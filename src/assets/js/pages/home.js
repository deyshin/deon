/**
 * home.js: the home page's specimens.
 *
 *   cookie sheet      a big "Accept all", two pale links, and a second screen of partners
 *                     that are all switched on
 *   hero              a 09:59 countdown that restarts on every load; stock and viewer
 *                     numbers that a script re-rolls every few seconds
 *   newsletter pop-up the way out is a sentence about enjoying full price
 *   toasts            purchases that never happened
 *
 * Everything is wired by neutral data attributes. In Fair mode core.js swaps in the honest
 * twins and this file wires those instead: same hooks, no tricks.
 */
import { onRender } from '../core.js';
import { getState, update, log, verdict, seen } from '../store.js';
import { ticker, jitter, toasts } from '../shop/behaviors.js';

const shop = document.getElementById('shop');
const inFrame = () => !!document.activeElement?.closest('.hf-ribbon, .hf-xray, .hf-marks');

/* ---------- cookie sheet ---------- */

const PARTNER_KINDS = [
  ['Ad Measurement Partner', 'Legitimate interest'],
  ['Audience Enrichment Partner', 'Personalised ads'],
  ['Identity Resolution Partner', 'Knowing it is you, everywhere'],
  ['Data Marketplace Partner', 'Sharing with their partners'],
  ['Retargeting Partner', 'Following you around, politely'],
];
const TOTAL_PARTNERS = 1847;

function wireCookies({ fair, reason }) {
  const sheet = document.querySelector('[data-ck]');
  if (!sheet) return;
  const { cookies } = getState();
  // Deon Corp remembers a yes for the whole session and forgets a no on the next page load.
  // The fair twin asks once and remembers either answer. A Fair-mode toggle always shows the
  // twin again, so the two versions can be compared.
  const settled = fair ? cookies.choice !== null : cookies.choice === 'accepted-all';
  if (reason === 'load' && settled) {
    sheet.hidden = true;
    return;
  }

  const layer1 = sheet.querySelector('[data-ck-layer="1"]');
  const layer2 = sheet.querySelector('[data-ck-layer="2"]');
  const list = sheet.querySelector('[data-ck-list]');
  const count = sheet.querySelector('[data-ck-count]');
  const boxes = () => [...list.querySelectorAll('input[type="checkbox"]')];
  let touched = false;
  let shownPartners = boxes().length;
  list.addEventListener('change', () => { touched = true; });

  // Lift Dee and the toasts above the sheet while it is open.
  const lift = () => shop.style.setProperty('--sh-lift', sheet.hidden ? '0px' : `${Math.round(sheet.getBoundingClientRect().height)}px`);
  const watcher = 'ResizeObserver' in window ? new ResizeObserver(lift) : null;
  watcher?.observe(sheet);
  lift();

  const finish = (choice, partners, how, v) => {
    update((s) => { s.cookies = { choice, partners }; });
    verdict('h1', v, how);
    sheet.hidden = true;
    watcher?.disconnect();
    shop.style.setProperty('--sh-lift', '0px');
    // Keyboard users were inside the sheet: put them at the start of the page content.
    if (sheet.contains(document.activeElement)) document.getElementById('main').focus({ preventScroll: true });
  };

  sheet.addEventListener('click', (event) => {
    const act = event.target.closest('[data-ck-act]')?.dataset.ckAct;
    if (!act) return;
    if (act === 'accept') {
      finish('accepted-all', fair ? boxes().length : TOTAL_PARTNERS, 'accepted-all', 'fell');
    } else if (act === 'reject') {
      finish('rejected', 0, fair ? 'rejected-all' : 'found-and-clicked-reject', 'dodged');
    } else if (act === 'manage') {
      layer1.hidden = true;
      layer2.hidden = false;
      layer2.querySelector('h2').focus({ preventScroll: true });
      log('h2', 'shown');
    } else if (act === 'more') {
      // 25 more switches, all on. There are 1,847; nobody gets to the end.
      for (let i = 0; i < 25 && shownPartners < TOTAL_PARTNERS; i += 1) {
        shownPartners += 1;
        const [kind, purpose] = PARTNER_KINDS[shownPartners % PARTNER_KINDS.length];
        const li = document.createElement('li');
        const label = document.createElement('label');
        const text = document.createElement('span');
        text.textContent = `${kind} No. ${String(shownPartners).padStart(4, '0')} `;
        const small = document.createElement('small');
        small.textContent = purpose;
        text.append(small);
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.className = 'sw';
        input.checked = true;
        label.append(text, input);
        li.append(label);
        list.append(li);
      }
      if (count) count.textContent = `Showing ${shownPartners.toLocaleString('en-US')} of 1,847 partners`;
      log('h2', 'choice', { choice: 'load-more', shown: shownPartners });
    } else if (act === 'save') {
      const on = boxes().filter((box) => box.checked).length;
      if (fair) {
        finish(on ? 'custom' : 'rejected', on, 'saved-my-own-choices', 'free');
      } else {
        // Partners that were never loaded count as on: they were pre-enabled too.
        const stillOn = on + (TOTAL_PARTNERS - shownPartners);
        update((s) => { s.results.h2 = { v: touched && on === 0 ? 'dodged' : 'fell', how: `${stillOn} partners left on` }; });
        finish('custom', stillOn, 'saved-choices', on === 0 && shownPartners === TOTAL_PARTNERS ? 'dodged' : 'fell');
      }
    }
  });
  log('h1', 'shown', { again: cookies.choice !== null });
}

/* ---------- hero ---------- */

function wireHero({ fair }) {
  if (fair) return; // the fair twin is plain text: nothing ticks, nothing moves
  ticker(document.querySelector('[data-clock]'), { from: 599, loop: true }); // and again after 00:00, forever
  jitter(document.querySelector('[data-stock]'), { min: 1, max: 4, every: [2600, 4200] });
  jitter(document.querySelector('[data-viewers]'), { min: 19, max: 64, every: [2200, 3800] });
  seen('h4', 'h5', 'h6', 'h8');
}

/* ---------- newsletter ---------- */

let popTimer = 0;

function wireNewsletter({ fair, reason }) {
  clearTimeout(popTimer);
  const pop = document.querySelector('[data-pop]');
  if (!pop) return;
  const state = getState();

  if (fair) {
    // The fair twin is an ordinary section of the page with two equal buttons.
    const act = pop.querySelector('.news__act');
    if (reason === 'load' && (state.newsletter === 'joined' || state.newsletter === 'declined')) {
      settle(act, state.newsletter);
    }
    pop.addEventListener('click', (event) => {
      const what = event.target.closest('[data-pop-act]')?.dataset.popAct;
      if (!what) return;
      const result = what === 'join' ? 'joined' : 'declined';
      update((s) => { s.newsletter = result; });
      verdict('h3', 'free', result);
      // The buttons are replaced by a line of text: move focus to it rather than lose it.
      settle(act, result).focus({ preventScroll: true });
    });
    return;
  }

  // Answered or closed once this session: Deon moves on to Dee. (A Fair-mode toggle re-arms it,
  // so the two versions can be compared.)
  if (state.newsletter && reason === 'load') return;
  const box = pop.querySelector('.pop__box');
  let returnTo = null;

  const open = () => {
    if (!pop.isConnected || !pop.hidden) return;
    // One interruption at a time: wait for the cookie sheet to go.
    if (document.querySelector('[data-ck]:not([hidden])')) {
      popTimer = setTimeout(open, 1500);
      return;
    }
    pop.hidden = false;
    log('h3', 'shown');
    // A pop-up like this takes focus. It never takes it from the honest frame.
    if (!inFrame()) {
      returnTo = document.activeElement;
      box.focus({ preventScroll: true });
    }
  };
  const close = (result, v, how) => {
    pop.hidden = true;
    update((s) => { s.newsletter = result; });
    verdict('h3', v, how);
    if (returnTo?.isConnected && returnTo !== document.body) returnTo.focus({ preventScroll: true });
    else if (box.contains(document.activeElement)) document.getElementById('main').focus({ preventScroll: true });
  };

  pop.addEventListener('click', (event) => {
    const what = event.target.closest('[data-pop-act]')?.dataset.popAct;
    if (what === 'join') close('joined', 'fell', 'joined');
    else if (what === 'no') close('declined', 'dodged', 'clicked-the-insult');
    else if (what === 'close') close('closed', 'dodged', 'found-the-x');
  });
  pop.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close('closed', 'dodged', 'pressed-escape');
  });
  popTimer = setTimeout(open, 4000);
}

function settle(act, result) {
  const done = document.createElement('p');
  done.className = 'done';
  done.tabIndex = -1;
  done.textContent = result === 'joined'
    ? 'Signed up. (This is a demonstration: no address was collected.)'
    : 'No problem. We will not ask again.';
  act.replaceWith(done);
  return done;
}

/* ---------- toasts ---------- */

const TOASTS = [
  ['Someone nearby just bought 3 mugs', 'Moments ago'],
  ['A shopper in your area added the Mug to their cart', '2 minutes ago'],
  ['Somebody, somewhere, is thinking about this mug', 'Right now'],
  ['14 mugs sold in the last hour', 'Updated just now'],
  ['Someone nearby just bought the Mug Protection Plan', '1 minute ago'],
];

function wireToasts({ fair }) {
  if (fair) return;
  toasts(document.querySelector('[data-toasts]'), {
    messages: TOASTS,
    first: 6500,
    onShow: (text) => log('h7', 'shown', { text }),
  });
}

onRender((ctx) => {
  wireCookies(ctx);
  wireHero(ctx);
  wireNewsletter(ctx);
  wireToasts(ctx);
});
