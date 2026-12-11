/**
 * run.js: the moving parts of the accessibility wing (/access/*).
 *
 * As on the other product pages, everything is wired through neutral data attributes:
 *
 *   data-say="text" data-into="id"  a control that writes one line of text into an element
 *   data-limit="40"                 a form or puzzle that starts over after that many seconds,
 *                                   without a warning. Only the broken twin has one.
 *   data-redo / data-verify         the puzzle's new-puzzle and check buttons
 *   data-h                          a puzzle square that shows a handle
 *   #hf-zoom                        the honest "Show this demo at 200%" switch
 *
 * Nothing here is stored or sent. These pages write nothing to the session.
 */
import { onRender } from '../core.js';
import { seeded } from '../shop/behaviors.js';

let timers = [];
const byId = (id) => (id ? document.getElementById(id) : null);
const shuffle = seeded(7);

/* ---------- data-say, and the puzzle's buttons ---------- */

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const square = target.closest('.ax-t');
  if (square) {
    square.classList.toggle('is-on');
    return;
  }
  const redo = target.closest('[data-redo]');
  if (redo) {
    newPuzzle(redo.closest('.ax-puz'), '');
    return;
  }
  const verify = target.closest('[data-verify]');
  if (verify) {
    check(verify.closest('.ax-puz'));
    return;
  }
  const control = target.closest('[data-say]');
  if (!control) return;
  if (control.tagName === 'A') event.preventDefault();
  const into = byId(control.getAttribute('data-into'));
  if (into) into.textContent = control.getAttribute('data-say');
});

/* ---------- the form that forgets ---------- */

function forgetful(form) {
  const seconds = Number(form.getAttribute('data-limit')) || 40;
  const start = () => timers.push(setTimeout(() => {
    if (!form.isConnected) return;
    form.reset();
    const lost = byId('lost');
    if (lost) {
      lost.textContent = 'Your session expired for your security. Please start again.';
      lost.hidden = false;
      lost.focus();
    }
    const said = byId('said');
    if (said) said.textContent = '';
    start();
  }, seconds * 1000));
  start();
}

/* ---------- the puzzle ---------- */

function newPuzzle(puz, message) {
  if (!puz) return;
  const grid = puz.querySelector('.ax-grid');
  const squares = [...grid.children];
  for (const sq of squares) sq.classList.remove('is-on');
  // Shuffle in place (Fisher-Yates), from a seeded generator so a run repeats exactly.
  for (let i = squares.length - 1; i > 0; i--) {
    const j = Math.floor(shuffle() * (i + 1));
    [squares[i], squares[j]] = [squares[j], squares[i]];
  }
  grid.replaceChildren(...squares);
  const said = byId('puzsaid');
  if (said) said.textContent = message;
}

function check(puz) {
  if (!puz) return;
  const wrong = [...puz.querySelectorAll('.ax-t')].some((sq) => sq.classList.contains('is-on') !== sq.hasAttribute('data-h'));
  if (wrong) {
    newPuzzle(puz, 'Please try again.');
    return;
  }
  const said = byId('puzsaid');
  if (said) said.textContent = '';
  const done = byId('said');
  if (done) done.textContent = 'Verified. Pretend your order was placed. Nothing left this tab.';
}

function expiring(puz) {
  const seconds = Number(puz.getAttribute('data-limit')) || 30;
  timers.push(setInterval(() => {
    if (puz.isConnected) newPuzzle(puz, 'The puzzle expired. Here is a new one.');
  }, seconds * 1000));
}

/* ---------- the honest zoom switch (outside the twins, so it survives Fair mode) ---------- */

const zoom = byId('hf-zoom');
if (zoom) {
  zoom.addEventListener('click', () => {
    const on = zoom.getAttribute('aria-pressed') !== 'true';
    zoom.setAttribute('aria-pressed', String(on));
    if (on) document.documentElement.setAttribute('data-zoomed', '');
    else document.documentElement.removeAttribute('data-zoomed');
    zoom.scrollIntoView({ block: 'nearest' });
  });
}

onRender(() => {
  for (const id of timers) { clearTimeout(id); clearInterval(id); }
  timers = [];
  const lost = byId('lost');
  if (lost) lost.hidden = true;
  for (const form of document.querySelectorAll('form[data-limit]')) forgetful(form);
  for (const puz of document.querySelectorAll('.ax-puz[data-limit]')) expiring(puz);
});
