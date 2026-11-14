/**
 * shell.js: what every Deon Corp page shares. The cart counter in the header, and Dee.
 *
 * Dee is the nagging specimen: a chat bubble that reopens by itself after you close it,
 * a little sooner each time, on every shop page. It is always dismissible, it never takes
 * focus and it never traps it. The fair twin is a Help button that opens only when asked.
 */
import { onRender } from '../core.js';
import { getState, update, log } from '../store.js';
import { money } from '../model.js';

/** One row of an order summary: <div><dt>name</dt><dd>$0.00</dd></div> */
export function sumRow(line) {
  const div = document.createElement('div');
  const dt = document.createElement('dt');
  dt.textContent = line.qty > 1 ? `${line.name} \u00d7 ${line.qty}` : line.name;
  const dd = document.createElement('dd');
  dd.textContent = money(line.total);
  div.append(dt, dd);
  return div;
}

/** Opened the cart or the checkout with nothing in it: put one mug in, and remember that we did. */
export function seedCart() {
  if (getState().cart.qty < 1) update((s) => { s.cart.qty = 1; s.cart.seeded = true; });
}

/* ---------- cart counter ---------- */

export function paintCartCount() {
  const { cart } = getState();
  for (const el of document.querySelectorAll('[data-cart-count]')) el.textContent = String(cart.qty);
}
paintCartCount();

/* ---------- Dee ---------- */

/** Seconds until Dee opens by itself, by how often it has been closed so far. */
const WAIT = [8, 12, 9, 7, 5, 4];
const waitFor = (closes) => WAIT[Math.min(closes, WAIT.length - 1)] * 1000;

const NAGS = [
  'Hi! I am Dee. I noticed you have not bought a mug yet. Is everything okay?',
  'Me again! The sale ends in 09:59. I would hate for you to miss it.',
  'You closed me. That is fine. I am fine. Mug?',
  'Still here! 37 people are viewing the mug. One of them could be you.',
  'I can do this all day. I am a script.',
];
const ANSWERS = {
  sale: 'The sale ends in 09:59. It has ended in 09:59 since we launched. Act now!',
  real: 'What a great question! Our lawyers love it. Please see the ribbon at the top of the page.',
  stop: 'Of course! I will give you some space. See you soon.',
};
const PLAIN_ANSWERS = {
  real: 'No. Deon is satire. Nothing is for sale and nothing is charged. The ribbon at the top of the page says the same.',
  leave: 'Open Membership settings from the Deon+ page and press Cancel membership. In Fair mode that is the whole process.',
};

let timer = 0;

function wireDee({ fair }) {
  clearTimeout(timer);
  const dee = document.querySelector('[data-dee]');
  if (!dee) return;
  const fab = dee.querySelector('[data-dee-act="toggle"]');
  const box = dee.querySelector('.dee__box');
  const msg = dee.querySelector('[data-dee-msg]');

  const isOpen = () => !box.hidden;
  const open = (auto) => {
    if (isOpen()) return;
    box.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    if (auto) {
      const s = update((state) => { state.dee.opens += 1; });
      msg.textContent = NAGS[(s.dee.opens - 1) % NAGS.length];
      log('d1', 'shown', { auto: true, n: s.dee.opens });
    }
  };
  const close = (how) => {
    if (!isOpen()) return;
    // Hand focus back only if it was inside the box. Dee never takes focus from anything else.
    const hadFocus = box.contains(document.activeElement);
    box.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    if (hadFocus) fab.focus({ preventScroll: true });
    const s = update((state) => { state.dee.closes += 1; });
    log('d1', 'choice', { choice: how, n: s.dee.closes });
    schedule();
  };
  /** The nag: after a close, Dee comes back by itself. Sooner each time. Never in the fair twin. */
  const schedule = () => {
    clearTimeout(timer);
    if (fair) return;
    timer = setTimeout(() => {
      if (!dee.isConnected) return;
      // Wait for the cookie sheet and the pop-up to go: one interruption at a time looks tidier.
      if (document.querySelector('[data-ck]:not([hidden]), [data-pop]:not([hidden]) .pop__shade')) return schedule();
      open(true);
    }, waitFor(getState().dee.closes));
  };

  fab.addEventListener('click', () => (isOpen() ? close('toggle') : open(false)));
  dee.querySelector('[data-dee-act="close"]').addEventListener('click', () => close('x'));
  dee.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.stopPropagation();
      close('escape');
    }
  });
  for (const btn of dee.querySelectorAll('[data-dee-say]')) {
    btn.addEventListener('click', () => {
      const what = btn.dataset.deeSay;
      msg.textContent = (fair ? PLAIN_ANSWERS : ANSWERS)[what];
      log('d1', 'choice', { choice: `asked:${what}` });
      if (what === 'stop') setTimeout(() => close('asked-to-stop'), 1800);
    });
  }
  schedule();
}

onRender(wireDee);
