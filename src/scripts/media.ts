// Terminal recordings and app clips. Both load only when they get close, play
// once when they come into view, and always have controls. Nobody who asked for
// less motion or less data gets anything that starts by itself.
declare const AsciinemaPlayer: { create(src: string, el: HTMLElement, options: object): { play(): void; pause(): void } };

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
let player: Promise<void> | undefined;
const loadPlayer = () => (player ??= new Promise((resolve, reject) => {
  const css = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/vendor/asciinema/asciinema-player.css" });
  const js = Object.assign(document.createElement("script"), { src: "/vendor/asciinema/asciinema-player.min.js", onload: () => resolve(), onerror: reject });
  document.head.append(css, js);
}));

const whenVisible = (el: Element, ratio: number, margin: string, run: () => void) => {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); run(); }
  }, { threshold: ratio, rootMargin: margin });
  observer.observe(el);
};

document.querySelectorAll<HTMLElement>("[data-cast]").forEach((el) => {
  whenVisible(el, 0, "400px", async () => {
    try { await loadPlayer(); } catch { return; }
    const narrow = matchMedia("(max-width: 640px)").matches;
    const src = narrow && el.dataset.castPhone ? el.dataset.castPhone : el.dataset.cast!;
    el.replaceChildren();
    el.classList.add("is-ready");
    const cast = AsciinemaPlayer.create(src, el, { fit: "width", theme: "diversio", poster: `npt:${el.dataset.poster}`, idleTimeLimit: 1.5, controls: true, terminalFontFamily: '"JetBrains Mono", monospace' });
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", el.dataset.label ?? "Terminal recording");
    if (!calm) whenVisible(el, 0.6, "0px", () => cast.play());
  });
});

document.querySelectorAll<HTMLVideoElement>("video[data-clip]").forEach((video) => {
  if (video.dataset.phone && matchMedia("(max-width: 640px)").matches) {
    video.poster = `${video.dataset.phone}.jpg`;
    video.removeAttribute("width");
    video.removeAttribute("height");
    video.src = `${video.dataset.phone}.mp4`;
  }
  if (calm) return;
  whenVisible(video, 0.6, "0px", () => { void video.play().catch(() => {}); });
});
