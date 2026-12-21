/** Resolves when the first-visit logo intro has finished (immediately when there is none). */
export const introDone = () =>
  new Promise<void>((resolve) => {
    if (!document.documentElement.hasAttribute("data-intro")) return resolve();
    window.addEventListener("apcs:intro-done", () => resolve(), { once: true });
  });
