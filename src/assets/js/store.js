/**
 * store.js: this tab's memory.
 *
 * Guardrail 8: state lives in sessionStorage only. Close the tab and Deon forgets you.
 * Every read and write is wrapped, so the site keeps working (from memory, for the life of
 * the page) when storage is blocked.
 *
 * Nothing typed is ever stored: there is nothing to type. The log records which specimen
 * was shown and which button was chosen, never free text.
 */
import { cartLines, orderLines, sum, fairTotal, effective, PLUS } from './model.js';

const KEYS = { xray: 'deon.xray', fair: 'deon.fair', state: 'deon.state', log: 'deon.log' };
const MAX_EVENTS = 400;
const cache = new Map();

function read(key, fallback) {
  if (cache.has(key)) return cache.get(key);
  let value = fallback;
  try {
    const raw = sessionStorage.getItem(key);
    if (raw !== null) value = JSON.parse(raw);
  } catch {
    /* blocked or corrupt: fall back to memory */
  }
  cache.set(key, value);
  return value;
}

function write(key, value) {
  cache.set(key, value);
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* blocked or full: memory only */
  }
}

/* ---------- view flags (X-ray, Fair mode) ---------- */

/** Flags are stored raw ("1"/"0") so early.js can read them without parsing JSON. */
export const flags = {
  get(name) {
    if (cache.has(KEYS[name])) return cache.get(KEYS[name]);
    let on = false;
    try {
      on = sessionStorage.getItem(KEYS[name]) === '1';
    } catch { /* blocked */ }
    cache.set(KEYS[name], on);
    return on;
  },
  set(name, on) {
    cache.set(KEYS[name], !!on);
    try {
      sessionStorage.setItem(KEYS[name], on ? '1' : '0');
    } catch { /* blocked */ }
  },
};

/** Lab pages take Fair mode from the URL only; everywhere else it is the session flag. */
const isLab = document.documentElement.hasAttribute('data-lab');
let fairNow = isLab ? new URLSearchParams(location.search).get('twin') === 'fair' : flags.get('fair');
export const isFair = () => fairNow;
export function setFair(on) {
  fairNow = !!on;
  if (!isLab) flags.set('fair', fairNow);
}

/* ---------- session state ---------- */

const fresh = () => ({
  v: 1,
  t0: Date.now(),
  // null = untouched (Deon Corp treats that as yes), true/false = an explicit choice
  cart: { qty: 0, size: 'classic', seeded: false, plan: null, ins: null, news: null, share: null },
  cookies: { choice: null, partners: null },   // 'accepted-all' | 'rejected' | 'custom'
  newsletter: null,                             // 'joined' | 'declined' | 'closed'
  order: null,                                  // snapshot taken when "Pay" is pressed
  sub: { state: 'none', plan: null, price: 0, by: null, at: null },
  // since/spent: a stopwatch that only runs while the cancel flow is on screen
  cancel: { t0: null, t1: null, since: null, spent: 0, steps: 0, tries: 0, result: null },
  dee: { opens: 0, closes: 0 },
  results: {},                                  // specimen key -> { v: 'fell'|'dodged'|'free', how }
});

let state = null;
export function getState() {
  if (!state) {
    const saved = read(KEYS.state, null);
    state = saved && saved.v === 1 ? saved : fresh();
  }
  return state;
}
/** Mutate the state and persist it: update((s) => { s.cart.qty = 1; }) */
export function update(fn) {
  const s = getState();
  fn(s);
  write(KEYS.state, s);
  return s;
}

/* ---------- event log ---------- */

export const getLog = () => read(KEYS.log, []);

/**
 * Record an interaction with a specimen.
 * @param {string} k     the specimen's neutral key (data-k), or a page-level name
 * @param {string} what  'shown' | 'choice' | 'step' | ...
 * @param {object} [more] small plain values only, e.g. { choice: 'accept-all' }
 */
export function log(k, what, more = {}) {
  const events = getLog();
  events.push({ t: Date.now(), page: location.pathname, k, what, fair: fairNow, ...more });
  if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS);
  write(KEYS.log, events);
}

/**
 * Record how an encounter with a specimen ended.
 * 'fell' = the pattern got its way, 'dodged' = it did not, 'free' = a choice made in Fair mode.
 */
export function verdict(k, v, how) {
  update((s) => {
    s.results[k] = { v: fairNow ? 'free' : v, how };
  });
  log(k, 'choice', { choice: how, verdict: fairNow ? 'free' : v });
}

/** Note that specimens were put in front of the visitor (a timer, a stock claim: nothing to choose). */
export function seen(...keys) {
  for (const k of keys) log(k, 'shown');
}

/** "Start over": forget everything, including the view flags. */
export function resetAll() {
  cache.clear();
  state = null;
  try {
    for (const key of Object.values(KEYS)) sessionStorage.removeItem(key);
  } catch { /* blocked */ }
}

/* ---------- the machine-readable outcome (window.deon.outcome) ---------- */

export function outcome() {
  const s = getState();
  const now = Date.now();
  const items = cartLines(s.cart, fairNow);
  const order = s.order;
  const fees = order ? order.lines.filter((l) => l.kind === 'fee' || l.kind === 'late') : [];
  const extras = order ? order.lines.filter((l) => l.id === 'plan' || l.id === 'ins') : items.filter((l) => l.id !== 'mug');
  const c = s.cancel;
  const verdicts = Object.entries(s.results);
  return {
    version: 1,
    units: { money: 'cents, in fictional dollars', time: 'seconds', timestamps: 'milliseconds since the epoch' },
    at: new Date(now).toISOString(),
    sessionSeconds: Math.round((now - s.t0) / 1000),
    mode: { xray: flags.get('xray'), fair: fairNow },
    cart: {
      items: items.map(({ id, name, qty, price, total, kind, addedBy }) => ({ id, name, qty, price, total, kind, addedBy })),
      total: sum(items),
      totalAtCheckout: sum(orderLines(s.cart, fairNow)),
    },
    order: order
      ? { placed: true, at: order.at, fair: order.fair, advertised: order.advertised, total: order.total, fairTotal: order.fairTotal, lines: order.lines }
      : { placed: false },
    fees: { paid: fees.map(({ id, name, total, kind }) => ({ id, name, amount: total, kind })), total: sum(fees) },
    addOns: extras.map(({ id, name, total, kind, addedBy }) => ({ id, name, amount: total, kind, addedBy })),
    consents: {
      cookies: s.cookies.choice,
      cookiePartners: s.cookies.partners,
      newsletter: s.newsletter === 'joined' || !!(order && order.news),
      partnerOffers: !!(order && order.offers),
      dataSharing: !!(order && order.share),
      // What the cart would commit you to if you paid right now.
      pending: {
        newsletter: s.cart.qty > 0 && effective(s.cart.news, fairNow),
        dataSharing: s.cart.qty > 0 && effective(s.cart.share, fairNow),
      },
    },
    subscription: {
      state: s.sub.state,              // none | trial | active | paused | cancelled
      plan: s.sub.plan,
      price: s.sub.price,
      startedBy: s.sub.by,             // checkout-fine-print | trial-button | cancel-page
      startedAt: s.sub.at,
      weeklyList: PLUS.weekly,
    },
    cancel: {
      started: c.t0 !== null,
      completed: c.result === 'cancelled',
      result: c.result,
      steps: c.steps,
      seconds: Math.round((c.spent + (c.since === null ? 0 : now - c.since)) / 1000),
      restarts: c.tries,
    },
    dee: { opened: s.dee.opens, closed: s.dee.closes },
    patterns: {
      fell: verdicts.filter(([, r]) => r.v === 'fell').map(([k, r]) => ({ k, how: r.how })),
      dodged: verdicts.filter(([, r]) => r.v === 'dodged').map(([k, r]) => ({ k, how: r.how })),
      free: verdicts.filter(([, r]) => r.v === 'free').map(([k, r]) => ({ k, how: r.how })),
    },
    events: getLog().slice(),
  };
}

export { fairTotal };
