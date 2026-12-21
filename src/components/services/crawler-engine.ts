/**
 * The shared motion for the crawling insects on the Cockroach Control and Bed Bugs Control pages.
 * Each insect is a fixed-position element moved with one transform. One requestAnimationFrame loop moves
 * whoever is on screen and stops when nobody is. Insects enter at an edge, turn gradually, sprint, pause,
 * and leave by another edge; they steer around text where there is room and never take pointer events.
 */

export type Kind = "across" | "down" | "diagonal";
export type Mode = "walk" | "drop";
export type Cast = {
  kind: Kind; base: number; size: number; gait: number; first: number;
  /** "drop": hangs from the top edge on a silk thread, pauses, then climbs back up. */
  mode?: Mode;
  /** Index of the insect this one follows: it enters at the same point and walks the same route, a little behind. */
  group?: number;
};
export type CrawlerOptions = {
  cast: Cast[];
  /** Direction the artwork faces, in radians (screen angles; 0 = right). */
  forward: number;
  /** Most insects shown at once: [phones, larger screens]. */
  limit: [number, number];
  /** Seconds range an insect stays away before it returns. */
  away: [number, number];
  /** Pause length range in seconds, and how long between pauses. */
  pause: [number, number];
  between: [number, number];
  /** Flying or weaving insects: how much the heading wanders, how quickly they can turn, and how often a pause is a landing. */
  wander?: { amp: number; freq: number; turn: number; land: number };
};

type Box = { l: number; t: number; r: number; b: number };
type Roach = {
  el: HTMLElement; kind: Kind; base: number; size: number; active: boolean; timer: number;
  x: number; y: number; heading: number; speed: number; sprint: number; goal: number; route: { x: number; y: number }[];
  goalTime: number; runTime: number; inside: boolean; pauseLeft: number; pausing: number;
  mode: Mode; group?: number; entry: { x: number; y: number; heading: number }; seed: number; wanderT: number; kick: number;
  landed: boolean; phase: "down" | "hang" | "up"; target: number; hang: number;
};

const TEXT = "main h1, main h2, main h3, main h4, main p, main li, main summary, main a, main button";
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Starts the crawlers inside `host` (one `.rc` child per cast member). Returns a function that stops them. */
export function startCrawlers(host: HTMLElement, o: CrawlerOptions) {
  const small = () => window.innerWidth < 640;
  const els = [...host.querySelectorAll<HTMLElement>(".rc")];
  const roaches: Roach[] = els.map((el, i) => ({
    el, kind: o.cast[i].kind, base: o.cast[i].base, size: o.cast[i].size, active: false, timer: 0,
    x: 0, y: 0, heading: 0, speed: 0, sprint: 0, goal: 0, route: [], goalTime: 0, runTime: 0, inside: false, pauseLeft: 0, pausing: 0,
    mode: o.cast[i].mode ?? "walk", group: o.cast[i].group, entry: { x: 0, y: 0, heading: 0 }, seed: rand(0, 6), wanderT: 0, kick: 0,
    landed: false, phase: "down", target: 0, hang: 0,
  }));
  let raf = 0, stopped = false, last = 0, boxes: Box[] = [], measured = 0;
  const limit = () => (small() ? o.limit[0] : o.limit[1]);

  // Text blocks in page coordinates; the insects steer around them while there is room.
  const measure = () => {
    boxes = [...document.querySelectorAll<HTMLElement>(TEXT)].map((n) => {
      const r = n.getBoundingClientRect();
      return { l: r.left + scrollX - 6, t: r.top + scrollY - 6, r: r.right + scrollX + 6, b: r.bottom + scrollY + 6 };
    });
    measured = performance.now();
  };
  const blocked = (x: number, y: number, radius: number) => {
    for (const b of boxes) if (x > b.l - radius && x < b.r + radius && y > b.t - radius && y < b.b + radius) return true;
    return false;
  };
  const scaleOf = (r: Roach) => r.size * (small() ? 0.78 : 1);

  // Entry point, heading and way-points for one crossing, by kind of route.
  const plan = (r: Roach) => {
    const w = window.innerWidth, h = window.innerHeight;
    const side = Math.random() < 0.5;
    const out = 60;
    let from: { x: number; y: number }, aim: number, stops: { x: number; y: number }[], exit: { x: number; y: number };
    if (r.kind === "across") {
      from = { x: side ? -out : w + out, y: rand(h * 0.15, h * 0.85) };
      aim = side ? 0 : Math.PI;
      stops = [{ x: rand(w * 0.3, w * 0.45), y: from.y + rand(-80, 80) }, { x: rand(w * 0.55, w * 0.75), y: from.y + rand(-120, 120) }];
      exit = { x: side ? w + out * 1.5 : -out * 1.5, y: rand(h * 0.1, h * 0.9) };
    } else if (r.kind === "down") {
      const top = Math.random() < 0.6;
      // On a phone there is no free column, so it keeps to the margin beside the text.
      const edge = side ? 22 : w - 22;
      from = { x: small() ? edge : rand(w * 0.08, w * 0.92), y: top ? -out : h + out };
      aim = top ? Math.PI / 2 : -Math.PI / 2;
      stops = [{ x: small() ? edge : from.x + rand(-90, 90), y: top ? h * rand(0.3, 0.45) : h * rand(0.55, 0.7) }];
      exit = { x: small() ? edge : rand(w * 0.05, w * 0.95), y: top ? h + out * 1.5 : -out * 1.5 };
    } else {
      const topLeft = Math.random() < 0.5;
      from = topLeft ? { x: -out, y: rand(0, h * 0.35) } : { x: w + out, y: rand(h * 0.55, h) };
      aim = topLeft ? Math.PI / 4 : (-3 * Math.PI) / 4;
      stops = [{ x: w * rand(0.35, 0.65), y: h * rand(0.35, 0.65) }];
      exit = topLeft ? { x: w + out * 1.5, y: h * rand(0.7, 1.1) } : { x: -out * 1.5, y: h * rand(-0.1, 0.3) };
    }
    r.x = from.x; r.y = from.y; r.heading = aim + rand(-0.35, 0.35);
    r.route = [...stops, exit];
    r.entry = { x: r.x, y: r.y, heading: r.heading };
  };

  // A follower enters where its leader did and walks the same route, a little off to one side.
  const follow = (r: Roach, lead: Roach) => {
    const j = () => rand(-16, 16);
    r.route = lead.route.map((p) => ({ x: p.x + j(), y: p.y + j() }));
    r.entry = lead.entry;
    r.x = lead.entry.x + rand(-8, 8); r.y = lead.entry.y + rand(-8, 8); r.heading = lead.entry.heading;
  };

  // A spider comes down from the top edge on a thread.
  const planDrop = (r: Roach) => {
    const w = window.innerWidth, h = window.innerHeight;
    r.x = small() ? (Math.random() < 0.5 ? 22 : w - 22) : rand(w * 0.1, w * 0.9);
    r.y = -70; r.heading = Math.PI / 2;
    r.target = h * rand(0.2, 0.45); r.hang = rand(1.8, 3.4); r.phase = "down";
    r.route = [{ x: r.x, y: r.target }]; r.entry = { x: r.x, y: r.y, heading: r.heading };
  };

  const later = (r: Roach, ms: number) => { r.timer = window.setTimeout(() => run(r), ms); };

  const run = (r: Roach) => {
    if (stopped) return;
    const live = roaches.filter((x) => x.active).length;
    if (document.hidden || live >= limit() || roaches.indexOf(r) >= limit()) return later(r, rand(3000, 7000));
    if (!boxes.length || performance.now() - measured > 2500) measure();
    const lead = r.group !== undefined ? roaches[r.group] : undefined;
    if (r.mode === "drop") planDrop(r);
    else if (lead && lead.active && lead.route.length) follow(r, lead);
    else plan(r);
    Object.assign(r, { active: true, speed: 0, goal: 0, goalTime: 0, runTime: 0, inside: false, pausing: 0, pauseLeft: rand(1.4, 3), sprint: r.base * rand(0.85, 1.15), landed: false, kick: 0 });
    // Placed at its entry point before it is shown, so it never flashes at a corner.
    r.el.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) rotate(${r.heading - o.forward}rad) scale(${scaleOf(r)})`;
    r.el.hidden = false;
    r.el.classList.add("is-moving");
    if (r.mode === "drop") r.el.classList.add("is-dropping");
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };

  const finish = (r: Roach) => {
    r.active = false;
    r.el.hidden = true;
    r.el.classList.remove("is-moving", "is-still", "is-landed", "is-dropping", "is-climbing");
    later(r, rand(o.away[0], o.away[1]) * 1000);
  };

  const moveDrop = (r: Roach, dt: number) => {
    r.runTime += dt;
    if (r.runTime > 45) return finish(r);
    r.wanderT += dt;
    if (r.phase === "down") {
      r.speed += (58 - r.speed) * Math.min(1, 2 * dt);
      r.y += r.speed * dt;
      if (r.y >= r.target) { r.phase = "hang"; r.speed = 0; r.el.classList.add("is-still"); }
    } else if (r.phase === "hang") {
      r.hang -= dt;
      r.x += Math.sin(r.wanderT * 1.4) * 5 * dt; // sways a little on the thread
      if (r.hang <= 0) { r.phase = "up"; r.heading = -Math.PI / 2; r.el.classList.remove("is-still"); r.el.classList.add("is-climbing"); }
    } else {
      r.speed += (44 - r.speed) * Math.min(1, 2 * dt);
      r.y -= r.speed * dt;
      if (r.y < -90) return finish(r);
    }
    r.el.style.transform = `translate3d(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px, 0) rotate(${(r.heading - o.forward).toFixed(3)}rad) scale(${scaleOf(r)})`;
  };

  const move = (r: Roach, dt: number) => {
    if (r.mode === "drop") return moveDrop(r, dt);
    const w = window.innerWidth, h = window.innerHeight;
    const target = r.route[r.goal];
    const dx = target.x - r.x, dy = target.y - r.y;
    r.runTime += dt;
    r.goalTime += dt;
    const onScreen = r.x > 0 && r.x < w && r.y > 0 && r.y < h;
    if (onScreen) r.inside = true;
    // Leave once it has walked off an edge (or if the walk drags on): never circle a way-point.
    if ((r.inside && (r.x < -60 || r.x > w + 60 || r.y < -60 || r.y > h + 60)) || r.runTime > 30) return finish(r);
    if (Math.hypot(dx, dy) < 110 || r.goalTime > 7) {
      r.goal++;
      r.goalTime = 0;
      if (r.goal >= r.route.length) return finish(r);
    }
    // Steer towards the way-point; if text lies ahead, bend to whichever side is clear.
    const reach = 60 * scaleOf(r) * 3;
    let want = Math.atan2(dy, dx);
    const ahead = (a: number) => blocked(r.x + scrollX + Math.cos(a) * reach, r.y + scrollY + Math.sin(a) * reach, reach * 0.5);
    if (ahead(r.heading)) {
      for (const turn of [0.5, -0.5, 1, -1, 1.5, -1.5]) {
        if (!ahead(r.heading + turn)) { want = r.heading + turn; break; }
      }
    }
    // Flyers and weavers: the heading drifts and now and then takes a sudden new bearing.
    const wd = o.wander;
    if (wd) {
      r.wanderT += dt;
      if (Math.random() < dt * 0.7 * wd.amp) r.kick = rand(-1.3, 1.3);
      r.kick *= 1 - Math.min(1, 3 * dt);
      want += Math.sin(r.wanderT * wd.freq + r.seed) * wd.amp * 0.5 + r.kick;
    }
    const turn = wd ? wd.turn : 3;
    r.heading += Math.max(-turn * dt, Math.min(turn * dt, wrap(want - r.heading) * (wd ? turn * 1.3 : 4) * dt)); // gradual turns
    // Sprint, stop dead, set off again.
    r.pauseLeft -= dt;
    if (r.pausing > 0) {
      r.pausing -= dt;
      r.speed = Math.max(wd && !r.landed ? 14 : 0, r.speed - 700 * dt);
      if (r.pausing <= 0) { r.el.classList.remove("is-still", "is-landed"); r.landed = false; r.sprint = r.base * rand(0.85, 1.2); }
    } else if (r.pauseLeft <= 0 && r.inside && r.goal < r.route.length - 1) {
      r.pausing = rand(o.pause[0], o.pause[1]);
      r.pauseLeft = rand(o.between[0], o.between[1]);
      r.el.classList.add("is-still");
      // A flyer sometimes settles (only where there is no text under it) instead of hovering.
      if (wd && Math.random() < wd.land && !blocked(r.x + scrollX, r.y + scrollY, reach * 0.4)) { r.landed = true; r.el.classList.add("is-landed"); }
    } else {
      r.speed += (r.sprint * (small() ? 0.75 : 1) - r.speed) * Math.min(1, 3 * dt);
    }
    r.x += Math.cos(r.heading) * r.speed * dt;
    r.y += Math.sin(r.heading) * r.speed * dt;
    r.el.style.transform = `translate3d(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px, 0) rotate(${(r.heading - o.forward).toFixed(3)}rad) scale(${scaleOf(r)})`;
  };

  const frame = (now: number) => {
    raf = 0;
    if (stopped) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (now - measured > 2500) measure();
    for (const r of roaches) if (r.active) move(r, dt);
    if (roaches.some((r) => r.active)) raf = requestAnimationFrame(frame);
  };

  els.forEach((el, i) => {
    el.hidden = true;
    el.style.setProperty("--gait", `${o.cast[i].gait}s`);
    later(roaches[i], o.cast[i].first + rand(0, 800)); // they arrive one after another
  });
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    roaches.forEach((r) => clearTimeout(r.timer));
  };
}
