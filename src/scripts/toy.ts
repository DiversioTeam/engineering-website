// The shared part of every exhibit: finding it, saying things, and doing steps one after another.
import { characters, copyOf, type Character } from "./alive";

const still = matchMedia("(prefers-reduced-motion: reduce)");
class Stopped extends Error {}

export interface Toy {
  root: HTMLElement;
  $: <T extends HTMLElement = HTMLElement>(selector: string) => T;
  $$: <T extends HTMLElement = HTMLElement>(selector: string) => T[];
  /** The tool says something, and looks at the part it is about. */
  say: (text: string, about?: Element | null) => void;
  /** Run steps with waits in between. Starting another run stops this one. */
  run: (steps: (wait: (ms: number) => Promise<void>) => Promise<void>) => void;
  /** Stop whatever is running. */
  stop: () => void;
  /** Call `then` when a [data-do="name"] button is pressed. */
  press: (name: string, then: (button: HTMLButtonElement) => void) => void;
  /** The checked value of a radio group, or "on"/"" for a switch. */
  value: (name: string) => string;
  /** Call `then` now and whenever any switch, choice or slider changes. */
  changed: (then: () => void) => void;
  /** Move an element so that its centre is over another one's. */
  over: (el: HTMLElement, target: Element, dx?: number, dy?: number) => void;
}

export const toy = (name: string, setup: (toy: Toy) => void) => {
  const root = document.querySelector<HTMLElement>(`[data-exhibit="${name}"]`);
  if (!root) return;
  const $ = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const $$ = <T extends HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)];
  const line = $("[data-say]");
  const who = (): Character | undefined => characters.get(root.querySelector<SVGSVGElement>(".x-who svg")!);
  let turn = 0;
  setup({
    root, $, $$,
    say: (text, about) => {
      if (line.textContent !== text) line.textContent = text;
      const character = who();
      character?.startle(0.45);
      if (about) { const box = about.getBoundingClientRect(); character?.lookAt(box.x + box.width / 2, box.y + box.height / 2, 2.5); }
    },
    run: (steps) => {
      const mine = ++turn;
      root.classList.add("is-running");
      const wait = (ms: number) => new Promise<void>((done, fail) => setTimeout(() => (mine === turn ? done() : fail(new Stopped())), still.matches ? Math.min(ms, 500) : ms));
      steps(wait).catch((error) => { if (!(error instanceof Stopped)) throw error; }).finally(() => { if (mine === turn) root.classList.remove("is-running"); });
    },
    stop: () => { turn++; root.classList.remove("is-running"); },
    press: (action, then) => $$<HTMLButtonElement>(`[data-do="${action}"]`).forEach((button) => button.addEventListener("click", () => then(button))),
    value: (field) => { const input = root.querySelector<HTMLInputElement>(`input[name$="${field}"]:checked`); return input ? input.value : ""; },
    changed: (then) => { root.addEventListener("input", then); then(); },
    over: (el, target, dx = 0, dy = 0) => {
      const box = target.getBoundingClientRect(), home = (el.offsetParent ?? root).getBoundingClientRect();
      el.style.translate = `${box.x - home.x + box.width / 2 - el.offsetWidth / 2 + dx}px ${box.y - home.y + box.height / 2 - el.offsetHeight / 2 + dy}px`;
    },
  });
  root.dataset.ready = "";
};

/** Hop another tool into the picture, like when something new gets built. */
export const visitor = (tool: string) => copyOf(tool);
