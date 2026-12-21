# Ample Pest Control Services website

Static website (Next.js App Router, TypeScript, custom CSS) for Ample Pest Control Services, Pune, plus a Cloudflare Worker that emails booking enquiries through Resend.

## Run locally

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # development server: http://localhost:3000
npm run build      # static export into ./out
npm run preview    # serve ./out at http://localhost:4000
npm run check      # typecheck + lint + build
```

## Before launch

- [ ] Optional: ask for a higher-quality logo (transparent PNG or vector). The current `public/images/ample-logo.png` is a JPEG with a white background whose outer ring touches the right edge. After replacing it, regenerate `src/app/icon.png` and `src/app/apple-icon.png`.
- [x] Phone number: only 9657972121 is used (the client removed the second number).
- [ ] Confirm WhatsApp is active on 9657972121.
- [ ] Verify the three company claims (below), or leave them hidden.
- [ ] Confirm the mission wording and the descriptive text in `src/data/services.ts`, especially the property-type and sanitization pages.
- [ ] Check that each listed sanitization method and service is really offered.
- [ ] Set `NEXT_PUBLIC_SITE_URL`. Until then canonical URLs and the sitemap point to `https://www.example.com`.
- [ ] Deploy and test the Worker, then set `NEXT_PUBLIC_ENQUIRY_API_URL`.
- [ ] Consider adding a short privacy notice: the form collects names, phone numbers and addresses.
- [ ] Optionally replace stock photography with the company's own photos.

## Editing content

| What | Where |
| --- | --- |
| Company name, phones, email, address, WhatsApp, mission, vision | `src/data/company.ts` |
| Services, descriptions, process steps, FAQs | `src/data/services.ts` |
| Booking form options and property types | `src/data/booking.ts` |
| Form validation (shared with the Worker) | `src/lib/enquiry.ts` |
| Colours, fonts, spacing | `src/styles/tokens.css` |

### Unverified claims

In `src/data/company.ts`, each entry in `claims` has `verified: false`: 20+ years of team experience, government-approved, valid licence since 2000. They appear nowhere on the site. After the client provides proof, set the flag to `true` and rebuild; they then show on the Home and About pages.

### Team photograph

Add the real photo (for example `public/images/about/team.webp`) and set `teamPhoto: "/images/about/team.webp"` in `src/data/company.ts`.

## Project layout

```
src/app/                 pages, sitemap.ts, robots.ts
src/components/          layout, services, contact, animations, ui
src/data/                company, services, booking, image sizes and credits
src/lib/                 validation, contact links, SEO helper
src/styles/              design tokens and CSS
public/images/           self-hosted photos + ASSET-SOURCES.md
worker/                  Cloudflare Worker (enquiry email)
scripts/                 preview server, post-build export fix, hero artwork composer
```

Main routes: `/`, `/about/`, `/services/`, `/contact/`; four category pages under `/services/`; 26 service pages under `/services/<category>/<slug>/`; `/image-credits/`.

## Images

Sources and licences are listed in `public/images/ASSET-SOURCES.md`. The photos are representative, not of the company's staff or jobs. Several are CC BY / CC BY-SA, which require the credit shown on `/image-credits/`, so keep that page while using them.

To replace a photo, overwrite both `name.webp` and `name-sm.webp` (720px wide), update its size in `src/data/image-sizes.json`, and update `image-credits.json` and `ASSET-SOURCES.md`.

## Hero artwork

The home-page hero is composed from licensed photographs (see `public/images/ASSET-SOURCES.md`) into two images in `public/images/hero/`: the scene and the flying insects. To change it, edit `scripts/render-hero/draw.js` and recompose. This needs Google Chrome. The script stops if an insect would land inside the shield.

```bash
npm install --no-save puppeteer-core
node scripts/render-hero/compose.mjs
```

## Deploy the site to Cloudflare Pages

1. Push this folder to a GitHub or GitLab repository.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repository.
3. Build command `npm run build`, output directory `out`.
4. Environment variables: `NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ENQUIRY_API_URL`.
5. Deploy, check the `*.pages.dev` address, then attach the custom domain under **Custom domains**.

`NEXT_PUBLIC_*` values are built into the site, so redeploy after changing them. `public/_headers` sets caching and basic security headers.

## Configure Resend

1. Create an account at resend.com.
2. **Domains → Add domain**, add the DNS records Resend shows at your DNS provider, and wait for "Verified". A Gmail address cannot be used as the sender.
3. **API Keys → Create** a key with sending access only.

For a first test without a domain, `onboarding@resend.dev` can send only to the email address of your Resend account.

## Deploy the Worker

1. Edit `worker/wrangler.toml`: set `ENQUIRY_FROM` (verified domain) and `ALLOWED_ORIGINS` (every address the site is served from, no trailing slash). `ENQUIRY_TO` is already the business email.
2. Then:

```bash
cd worker
npx wrangler login
npx wrangler secret put RESEND_API_KEY   # paste the key; never put it in a file
npx wrangler deploy
```

3. Put the printed `https://ample-enquiry.<subdomain>.workers.dev` URL in `NEXT_PUBLIC_ENQUIRY_API_URL` and rebuild the site.
4. Submit a real test enquiry and confirm the email arrives (check spam).

Local testing: copy `worker/.dev.vars.example` to `worker/.dev.vars`, run `npx wrangler dev` inside `worker/`, and set `NEXT_PUBLIC_ENQUIRY_API_URL=http://localhost:8787` in `.env.local`.

### Spam protection

Included: server-side validation, origin allow-list, hidden honeypot field, 10 KB body limit and a 5-per-minute per-IP rate limit. The origin check stops other websites' browsers, not scripts, which can send any header. If spam appears, add [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) to the form and verify its token in the Worker.

Enquiries are only emailed, not stored. If an email is lost there is no second copy.

## Notes

- Without `NEXT_PUBLIC_ENQUIRY_API_URL` the form never claims success; it offers WhatsApp and phone with the details filled in.
- `scripts/fix-export.mjs` works around a Windows-only Next.js export naming issue that otherwise causes 404s on page prefetch.
- TypeScript 5.9 and ESLint 9 are pinned for compatibility with Next.js tooling.

## 3D hero animation

The home hero plays a 25-second looping film (`DURATION` in `src/hero3d/engine.js`) rendered live with Three.js: the bare house, close-ups of ants, cockroaches, termites and mosquitoes, then a shield forming around the house while each pest in turn is stopped outside it (`src/hero3d/finale.js`).

- Captions: wording in `src/components/home/HeroCaptions.tsx`; timing in `CAPTIONS` in `src/hero3d/engine.js`.
- Opening frame: `public/hero3d/poster.webp` and `poster-sm.webp` are the film's first frame. Render them again if the exterior scene changes.
- Code: `src/hero3d/` (engine, insects, one file per scene). Component: `src/components/home/HeroAnimation.tsx`.
- Assets: seven small textures in `public/hero3d/` (Poly Haven, CC0). All models are built in code.
- The page shows the opening-frame poster first. The film downloads after load and fades in over it.
- The earlier still artwork (`HeroVisual.tsx`) is shown instead to visitors who prefer reduced motion or use data saver, on devices without hardware WebGL 2 or with under 4 GB of memory, and if playback is too slow.
- Playback pauses off screen and in hidden tabs, and has a pause button.
- Review frames without the website: `node scripts/hero3d/preview.mjs` (needs `npm install --no-save puppeteer-core esbuild`).
- To switch the film off, replace `<HeroAnimation>` in `HeroVisual.tsx` with the plain `.hero-art` wrapper.

