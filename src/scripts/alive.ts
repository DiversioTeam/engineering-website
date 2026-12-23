// What makes the logos alive. They breathe, blink, look at whatever is
// interesting, and each one does its own job when something sets it off.
//
// "Everything we draw should be alive by default." (Bret Victor, Stop Drawing Dead Fish)
//
// One animation loop for the page. It only runs for logos on screen, stops when
// the tab is hidden or someone presses the pause button, and never starts when
// the visitor asks for reduced motion.

const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const between = (low: number, high: number) => low + Math.random() * (high - low);

/** A damped spring: the same pull and drag diversio.com uses for its people. */
export class Spring {
  velocity = 0;
  constructor(public value = 0, private pull = 46, private drag = 9) {}
  step(target: number, dt: number) {
    this.velocity = (this.velocity + (target - this.value) * this.pull * dt) * Math.exp(-this.drag * dt);
    this.value += this.velocity * dt;
    return this.value;
  }
}

const pointer = { x: 0, y: 0, speed: 0, seen: -Infinity };
/** Page-wide clock that stands still while paused, so nothing jumps afterwards. */
let clock = 0;

export class Character {
  readonly name: string;
  onScreen = false;
  /** Screen speed in px/s, set by the stage while a logo is being dragged or springing back. */
  moving = { x: 0, y: 0 };
  /** Something worth looking at, in page pixels. The pointer wins when it is close. */
  interest: { x: number; y: number; until: number } | null = null;
  box = new DOMRect();

  private who: SVGGElement | null;
  private gazes: { el: SVGGElement; x: Spring; y: Spring }[];
  private eyes: SVGGElement[];
  private loose: { el: SVGGElement; swing: Spring; weight: number }[];
  private lean = new Spring();
  private squash = new Spring(0, 260, 9);
  private phase = Math.random() * 7;
  private blinkAt = between(1, 4);
  private wander = { x: 0, y: 0, until: 0 };
  private actingUntil = -1;
  private act: (now: number, dt: number, acting: boolean) => void;

  constructor(readonly svg: SVGSVGElement) {
    this.name = svg.dataset.logo!;
    const all = <T extends SVGElement>(selector: string) => [...svg.querySelectorAll<T>(selector)];
    this.who = svg.querySelector(".who");
    this.gazes = all<SVGGElement>(".gaze").map((el) => ({ el, x: new Spring(0, 160, 18), y: new Spring(0, 160, 18) }));
    this.eyes = all(".eyes");
    // Ears, tags and speech bubbles hang off the body, so they arrive late.
    this.loose = all<SVGGElement>(".ear, .label, .bubble").map((el, index) => ({ el, swing: new Spring(0, 90 - index * 14, 4), weight: el.matches(".bubble") ? 0.5 : 1 }));
    this.act = (jobs[this.name] ?? (() => () => {}))(this);
  }

  /** Something happened to it: a poke, a message, someone arriving. */
  startle(force = 1) {
    this.squash.velocity -= 1.5 * force;
    for (const part of this.loose) part.swing.velocity += between(60, 110) * force * (Math.random() < 0.5 ? -1 : 1);
    this.actingUntil = clock + 1.7;
  }

  lookAt(x: number, y: number, seconds: number) {
    this.interest = { x, y, until: clock + seconds };
  }

  /** How alarmed it is by a fast pointer close by, 0 to 1. */
  get alarm() {
    if (clock - pointer.seen > 0.4) return 0;
    const distance = Math.hypot(pointer.x - this.box.x - this.box.width / 2, pointer.y - this.box.y - this.box.height / 2);
    return clamp(1.3 - distance / (this.box.width * 1.1), 0, 1) * clamp(pointer.speed / 900, 0, 1);
  }

  step(dt: number) {
    const now = clock;
    const middle = { x: this.box.x + this.box.width / 2, y: this.box.y + this.box.height / 2 };
    const dx = pointer.x - middle.x, dy = pointer.y - middle.y;
    const reach = this.box.width * 1.6 + 120;
    const near = now - pointer.seen < 4 ? clamp(1 - Math.hypot(dx, dy) / reach, 0, 1) : 0;

    // Where to look: the pointer, then something that just happened, then nowhere in particular.
    let look = { x: this.wander.x, y: this.wander.y };
    const towards = (x: number, y: number) => {
      const length = Math.hypot(x, y) || 1, much = clamp(length / (this.box.width * 0.4), 0, 1);
      return { x: (x / length) * much, y: (y / length) * much };
    };
    if (this.interest && now > this.interest.until) this.interest = null;
    if (near > 0.05) look = towards(dx, dy);
    else if (this.interest) look = towards(this.interest.x - middle.x, this.interest.y - middle.y);
    else if (now > this.wander.until) this.wander = { x: between(-0.8, 0.8), y: between(-0.4, 0.6), until: now + between(1.4, 4) };
    for (const { el, x, y } of this.gazes) if (!el.closest(".peer")) this.gaze(el, x, y, look, dt);

    if (now > this.blinkAt) {
      const shut = now - this.blinkAt < 0.12;
      for (const eye of this.eyes) eye.style.transform = shut ? "scaleY(0.08)" : "";
      if (!shut) this.blinkAt = now + (Math.random() < 0.2 ? 0.16 : between(2, 6));
    }

    // The body leans towards what it looks at, drags behind when carried, and breathes from its feet.
    const lean = this.lean.step(look.x * (near > 0.05 ? 7 : 2.5) + clamp(this.moving.x * -0.03, -20, 20), dt);
    const stretch = clamp(this.moving.y * 0.00022, -0.14, 0.14);
    const squash = clamp(this.squash.step(0, dt), -0.24, 0.24) + Math.sin(now * 1.9 + this.phase) * 0.011 + stretch;
    const shiver = this.name === "courage" ? Math.sin(now * 70) * 5 * this.alarm : 0;
    if (this.who) this.who.style.transform = `translateX(${shiver.toFixed(1)}px) rotate(${lean.toFixed(2)}deg) scale(${(1 - squash * 0.75).toFixed(4)}, ${(1 + squash).toFixed(4)})`;

    for (const { el, swing, weight } of this.loose) {
      const angle = clamp(swing.step(clamp(this.moving.x * -0.06, -38, 38) * weight + lean * -0.8 + Math.sin(now * 1.3 + this.phase) * 1.6, dt), -26, 26);
      el.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    }
    this.act(now, dt, now < this.actingUntil);
  }

  gaze(el: SVGGElement, x: Spring, y: Spring, look: { x: number; y: number }, dt: number) {
    el.style.transform = `translate(${x.step(look.x * 5, dt).toFixed(2)}px, ${y.step(look.y * 4.5, dt).toFixed(2)}px)`;
  }

  get peerGazes() { return this.gazes.filter(({ el }) => el.closest(".peer")); }
}

// --- What each tool does -------------------------------------------------------------------------

type Job = (now: number, dt: number, acting: boolean) => void;
const part = (character: Character, selector: string) => character.svg.querySelector<SVGGElement>(selector)!;
const parts = (character: Character, selector: string) => [...character.svg.querySelectorAll<SVGGElement>(selector)];

const jobs: Record<string, (character: Character) => Job> = {
  // The stack really goes round the head: in front, then behind. A knock makes it dizzier.
  "dev-center": (me) => {
    const badges = parts(me, ".badge").map((el) => ({ el, at: Number(el.dataset.angle) / 360, front: el.parentElement!.matches(".orbit-front") }));
    const behind = part(me, ".orbit-behind"), front = part(me, ".orbit-front");
    // Even steps along the ring, so badges keep their distance at its narrow ends.
    const tilt = (-9 * Math.PI) / 180, steps = 360;
    const ring = Array.from({ length: steps + 1 }, (_, index) => {
      const angle = (index / steps) * Math.PI * 2, x = 312 * Math.cos(angle), y = 92 * Math.sin(angle);
      return { x: 512 + x * Math.cos(tilt) - y * Math.sin(tilt), y: 408 + x * Math.sin(tilt) + y * Math.cos(tilt), depth: Math.sin(angle), length: 0 };
    });
    for (let i = 1; i <= steps; i++) ring[i].length = ring[i - 1].length + Math.hypot(ring[i].x - ring[i - 1].x, ring[i].y - ring[i - 1].y);
    const total = ring[steps].length;
    const at = (share: number) => {
      const wanted = (((share % 1) + 1) % 1) * total;
      let low = 0, high = steps;
      while (high - low > 1) { const mid = (low + high) >> 1; if (ring[mid].length > wanted) high = mid; else low = mid; }
      const a = ring[low], b = ring[high], t = (wanted - a.length) / (b.length - a.length || 1);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, depth: a.depth + (b.depth - a.depth) * t };
    };
    for (const badge of badges) badge.at = ring[Math.round((((badge.at % 1) + 1) % 1) * steps)].length / total;
    const speed = new Spring(0.03, 6, 3);
    let turned = 0;
    return (_, dt, acting) => {
      turned += speed.step(acting ? 0.42 : 0.03, dt) * dt;
      for (const badge of badges) {
        const { x, y, depth } = at(badge.at + turned);
        badge.el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(0.8 + 0.22 * depth).toFixed(3)})`);
        badge.el.setAttribute("opacity", (0.86 + 0.14 * depth).toFixed(2));
        if (badge.front !== depth > 0) { badge.front = depth > 0; (badge.front ? front : behind).append(badge.el); }
      }
    };
  },

  // The works turn behind the house, and every run that passes leaves through the chimney.
  "local-ci": (me) => {
    const first = part(me, ".gear-a"), second = part(me, ".gear-b");
    const puffs = [1, 2, 3].map((n) => ({ el: part(me, `.puff-${n}`), size: new Spring(1, 150, 8), back: -1 }));
    const speed = new Spring(16, 8, 4);
    let turned = 0, was = false, runAt = clock + between(2.5, 5);
    return (now, dt, acting) => {
      turned += speed.step(acting ? 210 : 16, dt) * dt;
      first.style.transform = `rotate(${(turned % 360).toFixed(2)}deg)`;
      // Ten teeth drive seven, the other way round.
      second.style.transform = `rotate(${((-turned * 10 / 7) % 360).toFixed(2)}deg)`;
      if ((acting && !was) || now > runAt) {
        puffs.forEach((puff, index) => (puff.back = now + 0.45 + index * 0.2));
        runAt = now + between(5, 8);
      }
      was = acting;
      puffs.forEach(({ el, size, back }, index) => {
        const grown = clamp(size.step(now < back ? 0 : 1, dt), 0, 1.25);
        el.style.transform = `translate(${(Math.sin(now * 1.2 + index) * 4 - (1 - grown) * 34).toFixed(1)}px, ${(Math.cos(now * 0.9 + index) * 3 + (1 - grown) * 44).toFixed(1)}px) scale(${grown.toFixed(3)})`;
      });
    };
  },

  // The glass drifts over to whatever moved. Set it off and it goes round the whole ring.
  rextop: (me) => {
    const glass = part(me, ".glass"), ring = part(me, ".ring");
    const x = new Spring(0, 30, 6), y = new Spring(0, 30, 6), speed = new Spring(5, 10, 4);
    let turned = 0;
    return (now, dt, acting) => {
      const close = now - pointer.seen < 3 ? 1 : 0;
      const dx = (pointer.x - me.box.x - me.box.width / 2) / (me.box.width || 1), dy = (pointer.y - me.box.y - me.box.height / 2) / (me.box.height || 1);
      const pull = close * clamp(1.6 - Math.hypot(dx, dy), 0, 1);
      const gx = x.step(Math.sin(now * 0.8) * 10 + clamp(dx, -1, 1) * 46 * pull, dt), gy = y.step(Math.cos(now * 0.63) * 8 + clamp(dy, -1, 1) * 46 * pull, dt);
      turned += speed.step(acting ? 210 : 5, dt) * dt;
      glass.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px)`;
      ring.style.transform = `rotate(${(turned % 360).toFixed(2)}deg)`;
    };
  },

  // A question goes round the three of them, and they all watch it.
  "rex-agents": (me) => {
    const path = me.svg.querySelector<SVGPathElement>(".round")!, message = part(me, ".message");
    const length = path.getTotalLength();
    const points = Array.from({ length: 121 }, (_, index) => path.getPointAtLength((index / 120) * length));
    const peers = parts(me, ".peer").map((el) => {
      const [cx, feet] = el.style.transformOrigin.split(" ").map(parseFloat);
      const home = points.reduce((best, point, index) => (Math.hypot(point.x - cx, point.y - feet + 90) < Math.hypot(points[best].x - cx, points[best].y - feet + 90) ? index : best), 0) / 120;
      const box = (el as unknown as SVGGraphicsElement).getBBox();
      return { el, cx, feet, home, top: box.y, hop: new Spring(0, 240, 9), gaze: me.peerGazes.find((gaze) => el.contains(gaze.el))! };
    }).sort((a, b) => a.home - b.home);
    let from = 0, left = 0;
    const travel = 1.15, rest = 0.55;
    return (now, dt, acting) => {
      left += dt * (acting ? 2.2 : 1);
      if (left > travel + rest) { left = 0; from = (from + 1) % 3; peers[from].hop.velocity -= 0.6; }
      const a = peers[from].home, b = peers[(from + 1) % 3].home + (from === 2 ? 1 : 0);
      const t = clamp(left / travel, 0, 1), eased = t * t * (3 - 2 * t);
      if (t >= 1 && left - dt * (acting ? 2.2 : 1) < travel) peers[(from + 1) % 3].hop.velocity -= 1.5;
      // It waits just above whoever has it, so it never covers a face, and follows the ring in between.
      const way = points[Math.round((((a + (b - a) * eased) % 1) + 1) % 1 * 120)];
      const giver = peers[from], taker = peers[(from + 1) % 3], middle = Math.sin(t * Math.PI) * 0.45;
      const above = (peer: (typeof peers)[number]) => ({ x: peer.cx, y: peer.top - 58 });
      const p = above(giver), q = above(taker);
      const spot = { x: (p.x + (q.x - p.x) * eased) * (1 - middle) + way.x * middle, y: (p.y + (q.y - p.y) * eased) * (1 - middle) + way.y * middle };
      message.setAttribute("transform", `translate(${spot.x.toFixed(1)} ${spot.y.toFixed(1)}) scale(${(0.82 + 0.18 * Math.sin(t * Math.PI)).toFixed(3)})`);
      for (const peer of peers) {
        const squash = clamp(peer.hop.step(0, dt), -0.22, 0.22) + Math.sin(now * 2 + peer.cx) * 0.01;
        peer.el.style.transform = `scale(${(1 - squash * 0.75).toFixed(4)}, ${(1 + squash).toFixed(4)})`;
        const lx = spot.x - peer.cx, ly = spot.y - (peer.feet + peer.top) / 2, far = Math.hypot(lx, ly) || 1;
        me.gaze(peer.gaze.el, peer.gaze.x, peer.gaze.y, { x: lx / far, y: ly / far }, dt);
      }
    };
  },

  // Folds everything away, then opens the tools one after another. Now and then it swaps one.
  "agent-skills": (me) => {
    const blades = [1, 2, 3, 4, 5].map((n) => ({ el: part(me, `.blade-${n}`), open: new Spring(1, 130, 9), shut: -1 }));
    let was = false, swapAt = clock + between(2, 4);
    return (now, dt, acting) => {
      if (acting && !was) blades.forEach((blade, index) => (blade.shut = now + 0.35 + index * 0.13));
      was = acting;
      if (now > swapAt) { blades[Math.floor(Math.random() * 5)].shut = now + 0.5; swapAt = now + between(2.5, 5); }
      blades.forEach(({ el, open, shut }, index) => {
        const size = open.step(now < shut ? 0.35 : 1, dt);
        el.style.transform = `rotate(${(Math.sin(now * 1.1 + index) * 1.4 + (1 - size) * 14).toFixed(2)}deg) scaleY(${clamp(size, 0.2, 1.2).toFixed(3)})`;
      });
    };
  },

  // Reads down the list, line by line, and fixes the one that was wrong.
  "site-lens": (me) => {
    const rows = parts(me, ".row").map((el) => ({ el, light: el.querySelector("circle")!, colour: el.querySelector("circle")!.getAttribute("fill")!, nudge: new Spring(0, 160, 9) }));
    const page = part(me, ".page");
    let line = 0, nextAt = clock + 1, fixed = false;
    return (now, dt, acting) => {
      if (now > nextAt) {
        line = (line + 1) % (rows.length + 2);
        nextAt = now + (acting ? 0.16 : 0.7);
        if (line === 0) fixed = !fixed;
        const row = rows[line];
        if (row) {
          row.nudge.velocity += 190;
          row.light.setAttribute("fill", fixed ? "#36B37E" : row.colour);
          const box = me.box;
          if (box.width) me.lookAt(box.x + box.width * (0.55 + 0.35 * Math.random()), box.y + box.height * (0.25 + 0.085 * line), 0.9);
        }
      }
      for (const { el, nudge } of rows) el.style.transform = `translateX(${nudge.step(0, dt).toFixed(1)}px)`;
      page.style.transform = `translateY(${(Math.sin(now * 0.9) * 5).toFixed(1)}px)`;
    };
  },

  // Goes over the diff line by line. The pencil follows, and so do the eyes.
  "little-person": (me) => {
    const lines = parts(me, ".line").map((el) => ({ el, nudge: new Spring(0, 160, 9) }));
    const pencil = part(me, ".pencil"), reach = new Spring(0, 70, 8), scribble = new Spring(0, 40, 5);
    let line = 2, nextAt = clock + between(0.8, 1.8);
    return (now, dt, acting) => {
      if (now > nextAt) {
        line = (line + 1) % lines.length;
        nextAt = now + (acting ? 0.32 : between(1.1, 2.2));
        lines[line].nudge.velocity += 150;
        scribble.value = 1;
        const box = me.box;
        if (box.width) me.lookAt(box.x + box.width * 0.7, box.y + box.height * (0.14 + 0.11 * line), 1.2);
      }
      for (const { el, nudge } of lines) el.style.transform = `translateX(${clamp(nudge.step(0, dt), -9, 9).toFixed(1)}px)`;
      const angle = reach.step((line - 2.5) * 4, dt) + Math.sin(now * 26) * 2.4 * clamp(scribble.step(0, dt), 0, 1);
      pencil.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    };
  },

  // Tries to take off when you poke it, and settles back on the pad.
  launchpad: (me) => {
    const rocket = part(me, ".rocket"), lift = new Spring(0, 60, 5);
    let was = false;
    return (now, dt, acting) => {
      if (acting && !was) lift.velocity += 560;
      was = acting;
      const up = Math.max(0, lift.step(0, dt));
      rocket.style.transform = `translate(${up > 2 ? (Math.sin(now * 60) * 3).toFixed(1) : 0}px, ${(-up).toFixed(1)}px)`;
    };
  },

  // Leans on the panes until there is room.
  "pi-cmux": (me) => {
    const panes = [[1, -1, 0], [2, 1, -1], [3, 1, 1]].map(([n, x, y]) => ({ el: part(me, `.pane-${n}`), x, y }));
    const gap = new Spring(0, 90, 7);
    let shoveAt = clock + between(3, 6), until = 0;
    return (now, dt, acting) => {
      if (now > shoveAt) { until = now + 0.7; shoveAt = now + between(4, 8); }
      const open = gap.step(acting ? 30 : now < until ? 15 : 0, dt);
      for (const { el, x, y } of panes) el.style.transform = `translate(${(x * open).toFixed(1)}px, ${(y * open).toFixed(1)}px)`;
    };
  },

  // Gone. Nothing wakes it, but it does tip its halo.
  "just-dev": (me) => {
    const halo = part(me, ".halo"), tip = new Spring(0, 70, 3);
    let was = false;
    return (_, dt, acting) => {
      if (acting && !was) tip.velocity += 190;
      was = acting;
      halo.style.transform = `translateY(${(Math.abs(tip.value) * -1.6).toFixed(1)}px) rotate(${tip.step(0, dt).toFixed(2)}deg)`;
    };
  },
};

// --- The loop ------------------------------------------------------------------------------------

export const characters = new Map<SVGSVGElement, Character>();
const everyFrame = new Set<(dt: number, now: number) => void>();
/** Run something with the same clock, pause and reduced-motion rules as the logos. */
export const onFrame = (callback: (dt: number, now: number) => void) => everyFrame.add(callback);

let held = false, frame = 0, last = 0;
const tick = (time: number) => {
  frame = 0;
  const dt = Math.min(0.034, (time - last) / 1000 || 0.016);
  last = time;
  clock += dt;
  pointer.speed *= Math.exp(-5 * dt);
  const live = [...characters.values()].filter((character) => character.onScreen);
  // Read every position first, then write, so the browser lays the page out once.
  for (const character of live) character.box = character.svg.getBoundingClientRect();
  for (const callback of everyFrame) callback(dt, clock);
  for (const character of live) character.step(dt);
  run();
};
const run = () => {
  if (frame || held || still.matches || document.hidden) return;
  if (![...characters.values()].some((character) => character.onScreen)) return;
  frame = requestAnimationFrame(tick);
};
export const hold = (value: boolean) => { held = value; if (held) { cancelAnimationFrame(frame); frame = 0; } else { last = performance.now(); run(); } };

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) characters.get(entry.target as SVGSVGElement)!.onScreen = entry.isIntersecting;
  last = performance.now();
  run();
}, { rootMargin: "80px" });

/** Bring a logo on the page to life. `host` is what you poke. */
export const adopt = (svg: SVGSVGElement, host: Element = svg.closest("a, li, [data-poke]") ?? svg) => {
  const character = new Character(svg);
  characters.set(svg, character);
  watcher.observe(svg);
  host.addEventListener("pointerenter", () => character.startle(0.7));
  host.addEventListener("pointerdown", () => character.startle(1.2));
  host.addEventListener("focusin", (event) => { if ((event.target as HTMLElement).matches(":focus-visible")) character.startle(0.7); });
  return character;
};
document.querySelectorAll<SVGSVGElement>("svg[data-logo]").forEach((svg) => adopt(svg));

let copies = 0;
/** A second living copy of a logo that is already on the page (they all stand in the footer). */
export const copyOf = (name: string) => {
  const original = document.querySelector<SVGSVGElement>(`.crowd svg[data-logo="${name}"]`)!;
  const box = document.createElement("template");
  const id = `copy${++copies}`;
  box.innerHTML = original.outerHTML.replace(/\blogo\d+-/g, `${id}-`);
  const svg = box.content.querySelector("svg")!;
  svg.querySelectorAll<SVGElement>(".who, .eyes, .gaze").forEach((el) => { el.style.transform = ""; });
  return svg;
};
addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  const moved = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
  if (pointer.seen > -Infinity) pointer.speed = Math.min(2400, pointer.speed + moved * 6);
  Object.assign(pointer, { x: event.clientX, y: event.clientY, seen: clock });
}, { passive: true });
document.addEventListener("visibilitychange", () => { last = performance.now(); run(); });
still.addEventListener("change", () => { last = performance.now(); run(); });
