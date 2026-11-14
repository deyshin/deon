/**
 * behaviors.js: the moving parts that specimens share, on the funnel and in the Lab.
 *
 * Each helper takes an element and stops by itself when that element leaves the page
 * (a Fair-mode swap replaces specimens with fresh ones), so nothing needs to be torn down.
 * The element is found by the caller; nothing here depends on a telling class name.
 */

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 599 -> "09:59" */
export const mmss = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/** 3725 -> "01:02:05" */
export const hhmmss = (seconds) =>
  `${String(Math.floor(seconds / 3600)).padStart(2, '0')}:${mmss(seconds % 3600)}`;

/**
 * A countdown that is tied to nothing. It starts from `from` seconds when it is called,
 * that is: on every page load. With loop, it silently starts over after 00:00.
 * It reads the clock instead of counting ticks, so a throttled tab stays honest about
 * the one thing it is honest about: a second is a second.
 */
export function ticker(el, { from, loop = false }) {
  if (!el) return;
  const started = performance.now();
  const paint = () => {
    const gone = Math.floor((performance.now() - started) / 1000);
    const left = loop ? from - (gone % (from + 1)) : Math.max(from - gone, 0);
    const text = mmss(left);
    if (el.textContent !== text) el.textContent = text;
  };
  paint();
  const id = setInterval(() => (el.isConnected ? paint() : clearInterval(id)), 200);
}

/** A countdown to a real moment (a Date in ms). Reloading does not reset it. */
export function deadline(el, until) {
  if (!el) return;
  const paint = () => {
    const text = hhmmss(Math.max(Math.round((until - Date.now()) / 1000), 0));
    if (el.textContent !== text) el.textContent = text;
  };
  paint();
  const id = setInterval(() => (el.isConnected ? paint() : clearInterval(id)), 200);
}

/** Small seeded generator (mulberry32), so the Lab's "random" numbers repeat exactly. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A number that changes to another random value in [min, max] every `every` ms
 * (a [shortest, longest] pair). Up as well as down: that is the tell.
 * `write` puts the value on the page; by default it replaces the element's text.
 */
export function jitter(el, { min, max, every = [2000, 3000], random = Math.random, write }) {
  if (!el) return;
  const put = write || ((n) => { el.textContent = String(n); });
  let last = null;
  const wait = () => every[0] + random() * (every[1] - every[0]);
  const step = () => {
    if (!el.isConnected) return;
    let next = last;
    while (next === last) next = min + Math.floor(random() * (max - min + 1));
    last = next;
    put(next);
    setTimeout(step, wait());
  };
  setTimeout(step, wait());
}

/** Pop-up notices about purchases that never happened, one at a time. */
export function toasts(box, { messages, first = 5000, every = [9000, 15000], stay = 6000, onShow }) {
  if (!box) return;
  let i = 0;
  const show = () => {
    if (!box.isConnected) return;
    const [text, when] = messages[i % messages.length];
    i += 1;
    const toast = document.createElement('div');
    toast.className = 'toast';
    const dot = document.createElement('span');
    dot.className = 'toast__dot';
    dot.setAttribute('aria-hidden', 'true');
    const body = document.createElement('p');
    body.textContent = text;
    const small = document.createElement('small');
    small.textContent = when;
    body.append(small);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast__x';
    close.setAttribute('aria-label', 'Dismiss notice');
    close.textContent = '×';
    close.addEventListener('click', () => toast.remove());
    toast.append(dot, body, close);
    box.replaceChildren(toast);
    onShow?.(text);
    setTimeout(() => toast.remove(), stay);
    setTimeout(show, every[0] + Math.random() * (every[1] - every[0]));
  };
  setTimeout(show, first);
}
