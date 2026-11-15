/**
 * run.js: the moving parts of the product pages other than the shop (Social, Work,
 * Stream, News).
 *
 * As in the Lab, everything is wired through neutral data attributes, so the markup never
 * says what a thing is:
 *
 *   data-show="id"                 a control that reveals the element with that id
 *   data-hide="id"                 a control that hides it again
 *   data-after="6"                 on a hidden element: it appears by itself after 6 seconds
 *   data-again="20"                on the same element: after it is hidden, it comes back
 *   data-phone                   on such an element: it only appears by itself on a phone
 *                                  (a narrow screen, or touch with no mouse)
 *   data-refill="9+" data-wait="8" a count that is cleared when its button is used and
 *                                  returns by itself
 *   data-more                      a marker at the end of a list: whenever it scrolls into
 *                                  view, more rows are added in front of it
 *   data-next="8"                  a clock that counts down, moves [data-ep] on by one
 *                                  and starts over
 *   data-say="text" data-into="id" a control that writes one line of text into a status
 *   data-tick / data-roll          the same clock and re-drawn number as in the Lab
 *
 * These pages write nothing to the session, so nothing here reaches the Receipt.
 */
import { onRender } from '../core.js';
import { ticker, jitter, seeded } from '../shop/behaviors.js';

let timers = [];
let watcher = null;
const later = (fn, seconds) => timers.push(setTimeout(fn, seconds * 1000));
const every = (fn, seconds) => timers.push(setInterval(fn, seconds * 1000));
const byId = (id) => (id ? document.getElementById(id) : null);

const onPhone = () => matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;

function reveal(el, focus) {
  if (!el || !el.isConnected) return;
  if (!focus && el.hasAttribute('data-phone') && !onPhone()) return;
  el.hidden = false;
  if (focus) (el.querySelector('h2, h3, [tabindex="-1"]') || el).focus?.();
}

function conceal(el) {
  if (!el) return;
  el.hidden = true;
  const again = Number(el.getAttribute('data-again'));
  if (again > 0) later(() => reveal(el, false), again);
}

function wireClicks() {
  document.addEventListener('click', (event) => {
    const control = event.target instanceof Element ? event.target.closest('[data-show], [data-hide], [data-say]') : null;
    if (!control) return;
    if (control.tagName === 'A') event.preventDefault();

    const badge = control.querySelector('[data-refill]');
    if (badge) {
      badge.hidden = true;
      later(() => { if (badge.isConnected) badge.hidden = false; }, Number(badge.getAttribute('data-wait')) || 8);
    }
    if (control.hasAttribute('data-say')) {
      const into = byId(control.getAttribute('data-into'));
      if (into) into.textContent = control.getAttribute('data-say');
    }
    if (control.hasAttribute('data-hide')) conceal(byId(control.getAttribute('data-hide')));
    if (control.hasAttribute('data-show')) reveal(byId(control.getAttribute('data-show')), true);
  });
}

const FILLER = [
  ['Suggested for you', 'Ten mugs that changed how we think about mugs.'],
  ['Because you paused on a photo', 'A stranger has opinions about saucers.'],
  ['Popular near you', 'You will not believe what this kettle did next.'],
  ['People also looked at', 'Someone you have never met went to a wedding.'],
];

function wireMore(marker) {
  let made = 0;
  watcher = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting) || made >= 400) return;
    for (let i = 0; i < 4; i++, made++) {
      const [who, what] = FILLER[made % FILLER.length];
      const row = document.createElement('article');
      row.className = 'ap-post';
      const head = document.createElement('p');
      head.className = 'ap-post__who';
      head.textContent = who;
      const body = document.createElement('p');
      body.textContent = what;
      row.append(head, body);
      marker.before(row);
    }
    // The marker may still be in range after the new rows. Ask again, so it never runs dry.
    watcher.unobserve(marker);
    watcher.observe(marker);
  }, { rootMargin: '600px' });
  watcher.observe(marker);
}

function wireNext(clock) {
  const from = Number(clock.getAttribute('data-next')) || 8;
  const episode = clock.closest('[data-reel]')?.querySelector('[data-ep]');
  let left = from;
  clock.textContent = String(left);
  every(() => {
    if (!clock.isConnected) return;
    left -= 1;
    if (left <= 0) {
      if (episode) episode.textContent = String(Number(episode.textContent) + 1);
      left = from;
    }
    clock.textContent = String(left);
  }, 1);
}

wireClicks();

onRender(() => {
  for (const id of timers) { clearTimeout(id); clearInterval(id); }
  timers = [];
  watcher?.disconnect();
  watcher = null;

  for (const el of document.querySelectorAll('[data-after]')) later(() => reveal(el, false), Number(el.getAttribute('data-after')) || 5);
  for (const el of document.querySelectorAll('[data-more]')) wireMore(el);
  for (const el of document.querySelectorAll('[data-next]')) wireNext(el);
  for (const el of document.querySelectorAll('[data-tick]')) {
    ticker(el, { from: Number(el.getAttribute('data-from')) || 0, loop: el.hasAttribute('data-loop') });
  }
  for (const el of document.querySelectorAll('[data-roll]')) {
    const [min, max] = (el.getAttribute('data-roll') || '0-9').split('-').map(Number);
    jitter(el, { min, max, random: seeded(Number(el.getAttribute('data-seed')) || 1) });
  }
});
