/**
 * receipt.js: the debrief.
 *
 * Reads this tab's session (store.js) and writes an itemised receipt: pretend money paid,
 * items the shop added, consents given, subscriptions started, the cancel maze, Dee, and a
 * pattern-by-pattern score. Every line carries one plain sentence and a link to the entry
 * in /about that explains the pattern.
 *
 * The Receipt is part of the honest frame, so it may name patterns: it imports the
 * catalogue directly. Nothing here is sent anywhere; "Start over" clears sessionStorage.
 */
import { getState, getLog, outcome, resetAll } from '../store.js';
import { money } from '../model.js';
import { PATTERNS, KEYS } from '../data/patterns.js';

const mount = document.getElementById('receipt');

/* ---------- tiny DOM helpers ---------- */

function h(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child);
  }
  return node;
}

const CHIP = {
  fell: ['hf-chip hf-chip--fell', 'Got you'],
  dodged: ['hf-chip hf-chip--dodged', 'Dodged'],
  free: ['hf-chip hf-chip--free', 'Free choice'],
};
const chip = (kind, text) => h('span', { class: CHIP[kind]?.[0] || 'hf-chip', text: text || CHIP[kind][1] });

/** "Why" text followed by a link to the pattern's entry on /about. */
function why(text, patternId) {
  const span = h('span', { class: 'hf-lines__why' }, [text]);
  if (patternId && PATTERNS[patternId]) {
    span.append(' ', h('a', { href: `/about#${patternId}`, text: `About: ${PATTERNS[patternId].name}` }));
  }
  return span;
}

/** One receipt line: name (with optional chip), amount, explanation. */
function line({ name, amount = '', label, text, pattern, total = false }) {
  const nameEl = h('span', { class: 'hf-lines__name' }, [label || null, label ? ' ' : null, name]);
  const li = h('li', { class: total ? 'hf-lines__total' : null }, [nameEl, h('span', { class: 'hf-lines__amt', text: amount })]);
  if (text) li.append(why(text, pattern));
  return li;
}

const section = (title, items) => [h('h2', { text: title }), h('ul', { class: 'hf-lines' }, items)];
const words = (how) => String(how || '').replace(/-/g, ' ');
const PAGE_OF = { h: 'Home', m: 'The Mug', c: 'Cart', k: 'Checkout', p: 'Deon+', x: 'Cancel', d: 'Dee' };
/** Which thing on the page a key stands for, so that three "Pre-checked boxes" lines can be told apart. */
const THING = {
  h1: 'cookie sheet', h2: 'partner switches', h3: 'newsletter pop-up',
  m4: 'size picker',
  c1: 'Mug Protection Plan', c2: 'Spill Insurance', c3: 'newsletter box', c4: 'data-sharing box',
  k1: 'late fees', k2: 'offers checkbox', k3: 'small print under Pay',
  p0: 'FREE* trial', p1: 'plan picker',
  x1: 'first screen', x3: 'half-price offer', x4: 'Deon+ Lite offer', x5: 'pause offer', x6: 'last decline link', x7: 'last screen',
};
const pageOf = (key) => (THING[key] ? `${PAGE_OF[key[0]] || 'Deon'}: ${THING[key]}` : PAGE_OF[key[0]] || 'Deon');
const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const duration = (seconds) => (seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`);

/* ---------- the sections ---------- */

const MONEY_WHY = {
  item: ['What you came for.', null],
  chosen: ['You added this yourself.', null],
  sneaked: [PATTERNS['sneak-into-basket'].receipt, 'sneak-into-basket'],
  prechecked: [PATTERNS.preselection.receipt, 'preselection'],
  late: ['A real cost, but it was missing from every price until the payment step.', 'drip-pricing'],
  shipping: ['Shown as part of the price from the start.', null],
  fee: [PATTERNS['drip-pricing'].receipt, 'drip-pricing'],
};
const MONEY_LABEL = { sneaked: 'Added by the shop', prechecked: 'Pre-ticked', late: 'Shown late', fee: 'Late fee' };

function moneySection(o, state) {
  if (!o.order.placed) {
    const items = [line({
      name: 'Nothing charged',
      amount: money(0),
      text: 'You did not press Pay, so Deon Corp took no pretend money from you.',
    })];
    if (o.cart.items.length) {
      items.push(line({
        name: 'In your cart right now',
        amount: money(o.cart.total),
        text: `If you paid now the total would be ${money(o.cart.totalAtCheckout)}: the checkout adds shipping${o.mode.fair ? '' : ' and three fees'}.`,
        pattern: o.mode.fair ? null : 'drip-pricing',
      }));
    }
    return section('What you “paid”', items);
  }
  const items = o.order.lines.map((l) => {
    const seeded = l.id === 'mug' && l.addedBy === 'site';
    const [text, pattern] = seeded
      ? ['You opened the cart or the checkout with nothing in it, so the demo put one mug in to have something to show.', null]
      : MONEY_WHY[l.kind] || ['', null];
    return line({
      name: l.qty > 1 ? `${l.name} × ${l.qty}` : l.name,
      amount: money(l.total),
      label: MONEY_LABEL[l.kind] ? chip(null, MONEY_LABEL[l.kind]) : null,
      text,
      pattern,
    });
  });
  const extra = o.order.total - o.order.fairTotal;
  items.push(line({ name: 'Total “paid”', amount: money(o.order.total), total: true }));
  items.push(line({
    name: 'An honest shop would have charged',
    amount: money(o.order.fairTotal),
    text: 'The mug, shipping, and only the extras you added yourself.',
  }));
  items.push(line({
    name: 'Extra you “paid”',
    amount: money(extra),
    text: extra > 0
      ? `The price you were shown first was ${money(o.order.advertised)}. The rest arrived on the way to the Pay button.`
      : 'Nothing. The total you saw first is the total you paid.',
  }));
  return section(`What you “paid” (${state.order.fair ? 'Fair mode' : 'Deon Corp’s checkout'}, ${clock(state.order.at)})`, items);
}

function consentSection(o, state) {
  const items = [];
  const c = state.cookies;
  if (c.choice === 'accepted-all') {
    items.push(line({
      name: `Cookies: accepted for ${Number(c.partners).toLocaleString('en-US')} ${c.partners === 1 ? 'purpose' : 'partners and purposes'}`,
      label: chip(null, 'Given'),
      text: state.results.h1?.v === 'free' ? 'Accept and Reject were the same size. This one was your call.' : PATTERNS['lopsided-consent'].receipt,
      pattern: state.results.h1?.v === 'free' ? null : 'lopsided-consent',
    }));
  } else if (c.choice === 'custom') {
    items.push(line({
      name: `Cookies: ${Number(c.partners).toLocaleString('en-US')} left switched on`,
      label: chip(null, 'Given'),
      text: state.results.h1?.v === 'free' ? 'You switched these on yourself.' : 'Every partner was switched on in advance, and only a few were ever shown to you.',
      pattern: state.results.h1?.v === 'free' ? null : 'preselection',
    }));
  } else if (c.choice === 'rejected') {
    items.push(line({
      name: 'Cookies: rejected',
      label: chip(null, 'Refused'),
      text: state.results.h1?.v === 'free' ? 'One click, same size as Accept.' : 'You found the grey 11-pixel link. Deon Corp asks again on the next visit to the home page.',
      pattern: state.results.h1?.v === 'free' ? null : 'lopsided-consent',
    }));
  }
  if (state.newsletter === 'joined') {
    items.push(line({
      name: 'Newsletter: signed up',
      label: chip(null, 'Given'),
      text: state.results.h3?.v === 'free' ? 'Asked plainly, answered plainly.' : 'Signed up in the pop-up, where the other option was an insult.',
      pattern: state.results.h3?.v === 'free' ? null : 'confirmshaming',
    }));
  } else if (state.newsletter === 'declined' || state.newsletter === 'closed') {
    items.push(line({
      name: 'Newsletter pop-up: declined',
      label: chip(null, 'Refused'),
      text: state.results.h3?.v === 'free' ? 'A plain “No thanks” was enough.' : PATTERNS.confirmshaming.receipt,
      pattern: state.results.h3?.v === 'free' ? null : 'confirmshaming',
    }));
  }
  if (o.order.placed) {
    const fair = state.order.fair;
    items.push(line({
      name: `Newsletter and marketing email: ${state.order.news ? 'yes' : 'no'}`,
      label: chip(null, state.order.news ? 'Given' : 'Refused'),
      text: fair ? 'The box started empty.' : state.order.news ? PATTERNS.preselection.receipt : 'You unticked a box that was ticked for you.',
      pattern: fair ? null : 'preselection',
    }));
    items.push(line({
      name: `Details shared with advertising partners: ${state.order.share ? 'yes' : 'no'}`,
      label: chip(null, state.order.share ? 'Given' : 'Refused'),
      text: fair ? 'The box started empty.' : state.order.share ? PATTERNS.preselection.receipt : 'You unticked a box that was ticked for you.',
      pattern: fair ? null : 'preselection',
    }));
    items.push(line({
      name: `Offers from marketing partners: ${state.order.offers ? 'yes' : 'no'}`,
      label: chip(null, state.order.offers ? 'Given' : 'Refused'),
      text: fair
        ? 'One plain sentence and an empty box.'
        : state.order.offers ? PATTERNS['trick-question'].receipt : 'You ticked the box. In that sentence, a tick meant no.',
      pattern: fair ? null : 'trick-question',
    }));
  }
  if (!items.length) return [];
  return section('Consents', items);
}

const SUB_STATE = { trial: 'Trial running', active: 'Active', paused: 'Paused', cancelled: 'Cancelled' };
const SUB_WHY = {
  'checkout-fine-print': ['It started when you pressed Pay. The page said so in 9-pixel grey text under the button.', 'buried-terms'],
  'trial-button': ['It started with the FREE* trial. The asterisk was the price.', 'forced-continuity'],
  'cancel-page': ['You opened the cancel page without a membership, so one was started to give the demonstration something to cancel.', 'hard-to-cancel'],
};

function subSection(o) {
  const s = o.subscription;
  if (s.state === 'none') return [];
  const period = s.plan === 'annual' ? 'year' : 'week';
  const planName = { annual: 'Deon+ Annual', weekly: 'Deon+ Weekly', lite: 'Deon+ Lite' }[s.plan] || 'Deon+';
  const [text, pattern] = SUB_WHY[s.startedBy] || ['', null];
  const items = [line({
    name: planName,
    amount: `${money(s.price)} a ${period}`,
    label: chip(null, SUB_STATE[s.state] || s.state),
    text: s.startedBy === 'trial-button' && o.patterns.free.some((r) => r.k === 'p0')
      ? 'You started this in Fair mode, with the price and the renewal stated up front.'
      : text,
    pattern: s.startedBy === 'trial-button' && o.patterns.free.some((r) => r.k === 'p0') ? null : pattern,
  })];
  if (s.state !== 'cancelled') {
    items.push(line({
      name: 'It is still running',
      text: 'Nothing is really charged. On a real site this line would keep costing money until you got through the cancel flow.',
      pattern: 'hard-to-cancel',
    }));
  }
  return section('Subscriptions', items);
}

const CANCEL_RESULT = {
  cancelled: 'Cancelled',
  'kept:stay': 'Still a member: you pressed the button to stay',
  'kept:discount': 'Still a member: you took the half-price offer',
  'kept:lite': 'Still a member: you switched to Deon+ Lite',
  'kept:pause': 'Still a member: paused, and billing restarts by itself',
  'kept:finish': 'Still a member: you pressed “Finish”, which did not cancel',
};

function cancelSection(o) {
  const c = o.cancel;
  if (!c.started) return [];
  const fairRun = o.patterns.free.some((r) => r.k === 'x1');
  return section('Cancelling', [
    line({
      name: 'Screens you had to get through',
      amount: String(c.steps),
      text: fairRun ? 'One screen, two equal buttons.' : PATTERNS['hard-to-cancel'].receipt,
      pattern: fairRun ? null : 'hard-to-cancel',
    }),
    line({ name: 'Time on the cancel page', amount: duration(c.seconds), text: c.restarts ? `Including ${c.restarts} ${c.restarts === 1 ? 'time' : 'times'} you were sent back into the flow.` : '' }),
    line({
      name: 'Result',
      amount: '',
      label: chip(null, c.completed ? 'Out' : 'Not out'),
      text: CANCEL_RESULT[c.result] || 'Unfinished: you left the flow before the last screen.',
    }),
  ]);
}

function deeSection(o) {
  if (!o.dee.opened && !o.dee.closed) return [];
  return section('Dee', [line({
    name: 'Times Dee opened by itself',
    amount: String(o.dee.opened),
    text: `You closed it ${o.dee.closed} ${o.dee.closed === 1 ? 'time' : 'times'}. ${PATTERNS.nagging.receipt}`,
    pattern: 'nagging',
  })]);
}

function patternSection(state) {
  const order = 'hmckpxd';
  const entries = Object.entries(state.results)
    .filter(([key]) => KEYS[key] && !KEYS[key].ok)
    .sort(([a], [b]) => order.indexOf(a[0]) - order.indexOf(b[0]) || a.localeCompare(b));
  if (!entries.length) return [];
  const items = entries.map(([key, result]) => {
    const pattern = PATTERNS[KEYS[key].p];
    return line({
      name: `${pattern.name} (${pageOf(key)})`,
      label: chip(result.v),
      text: `You: ${words(result.how)}. ${result.v === 'free' ? 'In Fair mode both options were equally easy.' : pattern.receipt}`,
      pattern: pattern.id,
    });
  });
  return section('Pattern by pattern', items);
}

/** Patterns that were put on screen with nothing to choose: timers, stock claims, reviews. */
function shownSection(state) {
  const decided = new Set(Object.keys(state.results).map((key) => KEYS[key]?.p));
  const counts = new Map();
  for (const event of getLog()) {
    if (event.what !== 'shown' || event.fair) continue;
    const entry = KEYS[event.k];
    if (!entry || entry.ok || decided.has(entry.p)) continue;
    counts.set(entry.p, (counts.get(entry.p) || 0) + 1);
  }
  if (!counts.size) return [];
  const items = [...counts].map(([id, n]) => line({
    name: PATTERNS[id].name,
    amount: `${n}×`,
    text: PATTERNS[id].receipt,
    pattern: id,
  }));
  return section('Also put in front of you', items);
}

/* ---------- render ---------- */

function isEmpty(state, o) {
  return !o.order.placed && !o.cart.items.length && state.cookies.choice === null && state.newsletter === null &&
    o.subscription.state === 'none' && !o.cancel.started && !o.dee.opened && !o.dee.closed &&
    !Object.keys(state.results).length && !getLog().some((e) => e.what === 'shown');
}

function render() {
  const state = getState();
  const o = outcome();

  if (isEmpty(state, o)) {
    mount.replaceChildren(h('div', { class: 'hf-empty' }, [
      h('h2', { text: 'Nothing to itemise yet' }),
      h('p', { text: 'You have not been through the shop in this tab, so Deon Corp has not got anything out of you. Start at the storefront, try to buy the mug and nothing else, cancel Deon+, then come back.' }),
      h('p', {}, h('a', { class: 'hf-btn hf-btn--solid', href: '/', text: 'Start at the storefront' })),
    ]));
    return;
  }

  const fell = o.patterns.fell.length;
  const dodged = o.patterns.dodged.length;
  const score = h('ul', { class: 'hf-score' }, [
    h('li', {}, [h('b', { text: String(fell) }), ' ', fell === 1 ? 'pattern got its way' : 'patterns got their way']),
    h('li', {}, [h('b', { text: String(dodged) }), ' ', dodged === 1 ? 'pattern dodged' : 'patterns dodged']),
    o.order.placed ? h('li', {}, [h('b', { text: money(o.order.total - o.order.fairTotal) }), ' ', 'extra “paid”']) : null,
    o.cancel.started ? h('li', {}, [h('b', { text: duration(o.cancel.seconds) }), ' ', 'spent cancelling']) : null,
  ]);

  const receipt = h('div', { class: 'hf-receipt' }, [
    h('h2', { text: 'Deon Corp, honestly itemised' }),
    h('p', { class: 'hf-receipt__meta', text: `This tab only. Session started ${clock(state.t0)}. ${o.events.length} interactions logged. Nothing was sent anywhere.` }),
    score,
    ...moneySection(o, state),
    ...consentSection(o, state),
    ...subSection(o),
    ...cancelSection(o),
    ...deeSection(o),
    ...patternSection(state),
    ...shownSection(state),
  ]);

  const again = h('button', { type: 'button', class: 'hf-btn hf-btn--solid', text: 'Start over' });
  again.addEventListener('click', () => {
    resetAll();
    location.reload();
  });
  const raw = h('details', { class: 'hf-raw' }, [
    h('summary', { text: 'Show the raw session data (what window.deon.outcome() returns)' }),
    h('pre', { tabindex: '0', text: JSON.stringify(o, null, 2) }),
  ]);

  mount.replaceChildren(
    receipt,
    h('p', { class: 'hf-legal', text: 'General information, not legal advice.' }),
    h('div', { class: 'hf-actions' }, [again, h('a', { class: 'hf-btn', href: '/', text: 'Back to the storefront' })]),
    h('p', { class: 'hf-receipt__meta', text: '“Start over” clears this tab’s session, including X-ray and Fair mode.' }),
    raw,
  );
}

render();
