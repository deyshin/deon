/**
 * xray.js: the documentary layer. Loaded by core.js with import() the first time X-ray is
 * switched on; the annotation text (../data/patterns.js) comes with it and not before.
 *
 * X-ray never edits a specimen. Outlines and number badges live in two overlay layers that
 * are positioned from getBoundingClientRect(); the cards live in a panel right after the
 * ribbon. So a detector sees the same specimen markup with X-ray on or off.
 *
 * Linking works both ways and by keyboard:
 *   badge on the page  -> Enter/click -> focus moves to the card
 *   card "Show on page" -> Enter/click -> the element scrolls into view, focus moves to its badge
 */
import { PATTERNS, KEYS, REFS } from '../data/patterns.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const docked = matchMedia('(min-width: 1100px) and (min-height: 480px)');

let api = null;
let panel = null;
let flowLayer = null;
let fixedLayer = null;
let frame = 0;
let items = [];        // one per live [data-k] element
let signature = '';    // which keys are live, to notice when specimens come and go
let tickCount = 0;
let collapsed = !docked.matches;
const seenKeys = new Set(); // specimens that have been on screen at least once on this page
let onScreen = -1;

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

const liveTargets = () =>
  [...document.querySelectorAll('[data-k]')].filter((el) => !el.closest('.hf-xray, .hf-marks') && KEYS[el.dataset.k]);

/** A target counts as "on screen" when it is rendered and not hidden. */
function isRendered(el) {
  if (!el.isConnected) return false;
  if (typeof el.checkVisibility === 'function') {
    if (!el.checkVisibility({ visibilityProperty: true })) return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/** Is the element (or an ancestor) fixed to the viewport? Then its mark must be, too. */
function isFixed(el) {
  for (let node = el; node && node !== document.body; node = node.parentElement) {
    const position = getComputedStyle(node).position;
    if (position === 'fixed') return true;
  }
  return false;
}

function describe(el) {
  const entry = KEYS[el.dataset.k];
  const host = el.closest('[data-twin]');
  const fair = host ? host.dataset.twin === 'f' : false;
  if (entry.ok) return { entry, fair, ok: true, name: entry.name };
  return { entry, fair, ok: false, pattern: PATTERNS[entry.p], name: PATTERNS[entry.p].name };
}

/* ---------- cards ---------- */

function refList(pattern) {
  const list = h('ul');
  for (const [refId, how] of pattern.refs) {
    list.append(h('li', {}, [h('span', { class: 'hf-card__src', text: REFS[refId].label }), `: ${how}`]));
  }
  for (const [sc, name, note] of pattern.wcag || []) {
    list.append(h('li', {}, [h('span', { class: 'hf-card__src', text: `WCAG 2.2, ${sc} ${name}` }), `: ${note}`]));
  }
  return list;
}

function buildCard(item, n) {
  const { info } = item;
  const titleId = `hf-card-${n}-h`;
  const card = h('article', {
    class: `hf-card${info.ok ? ' hf-card--ok' : ''}`, id: `hf-card-${n}`, tabindex: '-1', 'aria-labelledby': titleId,
  });
  card.append(h('h3', { class: 'hf-card__h', id: titleId }, [h('span', { class: 'hf-num', text: String(n) }), h('span', { text: info.name })]));

  // The body is folded while the specimen has not been on screen yet (a later step of a
  // flow, a pop-up that has not fired), so the first full card is about something you can see.
  const body = h('div', { class: 'hf-card__body', id: `hf-card-${n}-body` });
  if (info.ok) {
    body.append(h('p', { class: 'hf-card__tag', text: 'Honest look-alike' }));
    body.append(h('p', { text: info.entry.why }));
  } else {
    if (info.fair) body.append(h('p', { class: 'hf-card__tag', text: 'Fair twin on the page' }));
    if (info.entry.note && !info.fair) body.append(h('p', { class: 'hf-card__here', text: `Here: ${info.entry.note}` }));
    const p = info.pattern;
    const dl = h('dl');
    dl.append(h('dt', { text: 'What it does' }), h('dd', { text: p.does }));
    dl.append(h('dt', { text: p.family === 'access' ? 'Who it stops' : 'Why it works on people' }), h('dd', { text: p.why }));
    dl.append(
      h('dt', { text: 'Who covers it' }),
      h('dd', {}, [refList(p), h('p', { class: 'hf-legal', text: 'General information, not legal advice.' })]),
    );
    dl.append(
      h('dt', { text: info.fair ? 'The honest version (what you see now)' : 'The honest version' }),
      h('dd', { text: p.honest }),
    );
    body.append(dl);
  }
  card.append(body);

  const show = h('button', { type: 'button', class: 'hf-btn hf-btn--small', text: 'Show on page' });
  show.setAttribute('aria-label', `Show number ${n}, ${info.name}, on the page`);
  show.addEventListener('click', () => showOnPage(item));
  const off = h('p', { class: 'hf-card__off', hidden: true });
  const peek = h('button', { type: 'button', class: 'hf-btn hf-btn--small', 'aria-controls': body.id, hidden: true });
  peek.addEventListener('click', () => {
    item.peek = !item.peek;
    applyState(item);
  });
  const foot = h('div', { class: 'hf-card__foot' }, [show, off, peek]);
  if (!info.ok && !info.fair) {
    foot.append(h('a', { href: `/about#${info.pattern.id}`, text: 'More in About' }));
  }
  card.append(foot);
  Object.assign(item, { card, body, showBtn: show, offNote: off, peekBtn: peek });
  return h('li', {}, card);
}

/** Bring a card and its mark in line with whether the specimen is on screen. */
function applyState(item) {
  const seen = seenKeys.has(item.el.dataset.k);
  const open = item.shown || seen || !!item.peek;
  item.mark.hidden = !item.shown;
  item.card.classList.toggle('is-off', !item.shown);
  item.body.hidden = !open;
  item.showBtn.hidden = !item.shown;
  item.offNote.hidden = item.shown;
  item.offNote.textContent = seen ? 'Not on screen right now.' : 'Not on screen yet.';
  item.peekBtn.hidden = item.shown || seen;
  item.peekBtn.setAttribute('aria-expanded', String(!!item.peek));
  item.peekBtn.textContent = item.peek ? 'Fold this card' : 'Read it anyway';
}

/** "5 deceptive elements on this page, 2 on screen now" */
function paintCount() {
  const barrier = (item) => item.info.pattern?.family === 'access';
  const deceptive = items.filter((item) => !item.info.ok && !item.info.fair && !barrier(item)).length;
  const barriers = items.filter((item) => !item.info.ok && !item.info.fair && barrier(item)).length;
  const fair = items.filter((item) => !item.info.ok && item.info.fair).length;
  const honest = items.filter((item) => item.info.ok).length;
  const parts = [];
  if (deceptive) parts.push(`${deceptive} deceptive ${deceptive === 1 ? 'element' : 'elements'}`);
  if (barriers) parts.push(`${barriers} ${barriers === 1 ? 'barrier' : 'barriers'}`);
  if (fair) parts.push(`${fair} fair ${fair === 1 ? 'twin' : 'twins'}`);
  if (honest) parts.push(`${honest} honest ${honest === 1 ? 'look-alike' : 'look-alikes'}`);
  onScreen = items.filter((item) => item.shown).length;
  const now = onScreen === items.length ? '' : `, ${onScreen} on screen now`;
  panel.refs.count.textContent = parts.length ? `${parts.join(', ')} on this page${now}` : 'Nothing is marked on this page';
}

function buildPanel() {
  panel = h('section', { class: 'hf-xray', 'aria-labelledby': 'hf-xray-h' });
  const count = h('span', { class: 'hf-xray__count' });
  const title = h('h2', { class: 'hf-xray__title', id: 'hf-xray-h' }, ['X-ray', count]);
  const fold = h('button', { type: 'button', class: 'hf-btn hf-btn--small hf-xray__fold', 'aria-controls': 'hf-xray-body' });
  fold.addEventListener('click', () => setCollapsed(!collapsed));
  const head = h('div', { class: 'hf-xray__head' }, [title, fold]);
  const intro = h('p', { class: 'hf-xray__intro' });
  const list = h('ol', { class: 'hf-xray__list' });
  const rest = h('div', { class: 'hf-xray__rest', hidden: true });
  const body = h('div', { class: 'hf-xray__body', id: 'hf-xray-body' }, [intro, list, rest]);
  panel.append(head, body);
  panel.refs = { count, fold, intro, list, rest };
  document.getElementById('hf-xray-mount').replaceChildren(panel);
  setCollapsed(collapsed);
}

function setCollapsed(value) {
  collapsed = value;
  panel.classList.toggle('is-collapsed', collapsed);
  panel.refs.fold.setAttribute('aria-expanded', String(!collapsed));
  panel.refs.fold.textContent = collapsed ? 'Show cards' : 'Hide cards';
}

/* ---------- marks ---------- */

function buildMark(item, n) {
  const { info } = item;
  const kind = info.ok ? ' hf-mark--ok' : info.fair ? ' hf-mark--fair' : '';
  const btn = h('button', { type: 'button', class: 'hf-mark__btn', text: info.ok ? `${n} ok` : info.fair ? `${n} fair` : String(n) });
  btn.setAttribute('aria-label', `X-ray ${n}: ${info.name}${info.fair ? ', fair twin' : ''}. Go to its card.`);
  btn.addEventListener('click', () => showCard(item));
  const mark = h('div', { class: `hf-mark${kind}`, hidden: true }, btn);
  item.mark = mark;
  item.markBtn = btn;
  item.box = '';
  return mark;
}

function place(item) {
  const shown = isRendered(item.el);
  if (shown !== item.shown) {
    item.shown = shown;
    if (shown) seenKeys.add(item.el.dataset.k);
    applyState(item);
  }
  if (!shown) return;
  const rect = item.el.getBoundingClientRect();
  const pad = 4;
  const maxRight = document.documentElement.clientWidth - 2;
  let left = rect.left - pad;
  let top = rect.top - pad;
  let right = Math.min(rect.right + pad, maxRight);
  left = Math.max(left, 2);
  const width = Math.max(right - left, 12);
  const height = rect.height + pad * 2;
  if (!item.fixed) {
    left += scrollX;
    top += scrollY;
  }
  // Where there is room, the number hangs beside the outline instead of on its corner,
  // so it does not sit on top of the thing it points at (a checkbox, a small link).
  // "Room" means: space to the left, and no other marked element in that space.
  item.rect = rect;
  const badge = item.markBtn.offsetWidth;
  let side = rect.left - pad >= badge + 10;
  if (side) {
    const x1 = rect.left - pad - 3 - badge;
    const x2 = rect.left - pad - 3;
    const y1 = rect.top - pad - 3;
    const y2 = y1 + 28;
    side = !items.some((other) => other !== item && other.shown && other.rect &&
      other.rect.right > x1 && other.rect.left < x2 && other.rect.bottom > y1 && other.rect.top < y2);
  }
  const box = `${Math.round(left)},${Math.round(top)},${Math.round(width)},${Math.round(height)},${side}`;
  if (box === item.box) return;
  item.box = box;
  item.mark.classList.toggle('hf-mark--side', side);
  const s = item.mark.style;
  s.left = `${Math.round(left)}px`;
  s.top = `${Math.round(top)}px`;
  s.width = `${Math.round(width)}px`;
  s.height = `${Math.round(height)}px`;
}

function tick() {
  tickCount += 1;
  // Twice a second: did specimens appear or disappear (a new step, a toast, a twin swap)?
  if (tickCount % 30 === 0) {
    const now = liveTargets().map((el) => el.dataset.k).join(',');
    if (now !== signature) scan();
    else for (const item of items) item.fixed = isFixed(item.el);
  }
  for (const item of items) place(item);
  if (items.filter((item) => item.shown).length !== onScreen) paintCount();
  frame = requestAnimationFrame(tick);
}

/* ---------- linking ---------- */

function setCurrent(item) {
  for (const other of items) {
    other.card.classList.toggle('is-current', other === item);
    other.mark.classList.toggle('is-current', other === item);
  }
}

function showCard(item) {
  if (collapsed) setCollapsed(false);
  setCurrent(item);
  item.card.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  item.card.focus({ preventScroll: true });
}

function showOnPage(item) {
  if (!item.shown) return;
  setCurrent(item);
  if (!item.fixed) item.el.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  item.markBtn.focus({ preventScroll: true });
}

/* ---------- scan: (re)build cards and marks from what is on the page ---------- */

function scan() {
  const focusedKey = items.find((item) => item.card.contains(document.activeElement) || item.markBtn === document.activeElement)?.el.dataset.k;
  const currentKey = items.find((item) => item.card.classList.contains('is-current'))?.el.dataset.k;
  const targets = liveTargets();
  signature = targets.map((el) => el.dataset.k).join(',');
  items = targets.map((el) => ({ el, info: describe(el), fixed: isFixed(el), shown: null }));

  const { intro, list, rest } = panel.refs;
  const cards = [];
  const flow = [];
  const fixed = [];
  items.forEach((item, i) => {
    cards.push(buildCard(item, i + 1));
    (item.fixed ? fixed : flow).push(buildMark(item, i + 1));
  });
  list.replaceChildren(...cards);
  flowLayer.replaceChildren(...flow);
  fixedLayer.replaceChildren(...fixed);

  intro.textContent = !items.length
    ? 'This page belongs to the honest frame. There are no specimens on it.'
    : api.isFair()
      ? 'Fair mode is on, so the numbered outlines (dashed) show the honest twins. Switch Fair mode off to see what they replace.'
      : 'Each numbered outline on the page has a card here. Activate a number to jump to its card; use “Show on page” to jump back.';

  // Specimens that exist only in the other twin: say so instead of pretending they are gone.
  const absent = api.absentKeys().filter(({ key }) => KEYS[key] && !KEYS[key].ok);
  if (absent.length) {
    const names = [...new Set(absent.map(({ key }) => PATTERNS[KEYS[key].p].name))];
    const lead = absent[0].fair
      ? 'Removed by Fair mode (the honest version has nothing to show in their place):'
      : 'Only in the fair twin:';
    rest.replaceChildren(h('p', { text: lead }), h('ul', {}, names.map((name) => h('li', { text: name }))));
    rest.hidden = false;
  } else {
    rest.hidden = true;
  }

  for (const item of items) place(item);
  paintCount();
  const again = (key) => (key ? items.find((item) => item.el.dataset.k === key) : null);
  if (again(currentKey)) setCurrent(again(currentKey));
  if (again(focusedKey)) again(focusedKey).card.focus({ preventScroll: true });
  return items.length;
}

/* ---------- public ---------- */

export function open(coreApi) {
  api = coreApi;
  if (!panel) buildPanel();
  else document.getElementById('hf-xray-mount').replaceChildren(panel);
  flowLayer ??= h('div', { class: 'hf-marks' });
  fixedLayer ??= h('div', { class: 'hf-marks hf-marks--fixed' });
  document.body.append(flowLayer, fixedLayer);
  const count = scan();
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(tick);
  return count;
}

export function close() {
  cancelAnimationFrame(frame);
  panel?.remove();
  flowLayer?.remove();
  fixedLayer?.remove();
  items = [];
  signature = '';
}

/** Called by core.js after a twin swap. */
export function refresh() {
  if (panel?.isConnected) scan();
}
