/**
 * core.js: runs on every page, before any page script.
 *
 *  1. Fair twins. Every specimen host is marked [data-twin]. Its deceptive markup is live in
 *     the HTML; its honest twin waits in a child <template>. Switching Fair mode re-renders
 *     each host from one fragment or the other. The inactive twin is never in the document:
 *     not visible, not focusable, not in the accessibility tree, not in querySelector results.
 *  2. The ribbon toggles (X-ray, Fair mode). X-ray code and all annotation text are loaded
 *     with a dynamic import() the first time X-ray is switched on, and not before.
 *  3. window.deon: the machine-readable outcome of this tab's session.
 *
 * Page scripts hook in with onRender(fn): fn runs once at load and again after every swap,
 * because a swap replaces the specimen's elements and their listeners with fresh ones.
 */
import { flags, isFair, setFair, getLog, log, outcome, resetAll } from './store.js';

const root = document.documentElement;
const isLab = root.hasAttribute('data-lab');
const status = document.getElementById('hf-status');
const say = (text) => {
  // Clear first so the same message is announced again if it repeats.
  if (!status) return;
  status.textContent = '';
  setTimeout(() => { status.textContent = text; }, 50);
};

/* ---------- 1. fair twins ---------- */

/** @type {{host: Element, d: HTMLTemplateElement, f: HTMLTemplateElement}[]} */
const twins = [];
for (const host of document.querySelectorAll('[data-twin]')) {
  const fairTpl = host.querySelector(':scope > template');
  const deceptive = document.createElement('template');
  for (const node of [...host.childNodes]) {
    if (node !== fairTpl) deceptive.content.append(node.cloneNode(true));
  }
  fairTpl?.remove();
  host.dataset.twin = 'd';
  // A host without a <template> has no separate twin: it shows the same thing in both modes.
  twins.push({ host, d: deceptive, f: fairTpl || deceptive });
}

const renderers = [];
let rendered = false;

function renderTwins(fair, reason) {
  for (const twin of twins) {
    // At load without Fair mode, the deceptive markup is already live: leave it alone.
    if (reason === 'load' && !fair) continue;
    twin.host.replaceChildren((fair ? twin.f : twin.d).content.cloneNode(true));
    twin.host.dataset.twin = fair ? 'f' : 'd';
  }
  if (fair) root.dataset.fair = 'on';
  else delete root.dataset.fair;
  rendered = true;
  for (const fn of renderers) fn({ fair, reason });
  xray?.refresh();
}

/**
 * Register a function that wires up the page's specimens.
 * It is called with { fair, reason } where reason is 'load' or 'toggle'.
 */
export function onRender(fn) {
  renderers.push(fn);
  if (rendered) fn({ fair: isFair(), reason: 'load' });
}

/* ---------- 2. ribbon toggles ---------- */

const xrayBtn = document.getElementById('hf-xray-toggle');
const fairBtn = document.getElementById('hf-fair-toggle');

function paint(btn, on) {
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(on));
  const chip = btn.querySelector('.hf-toggle__state');
  if (chip) chip.textContent = on ? 'on' : 'off';
}

let xray = null; // the lazily imported module, once loaded
let xrayOn = false;

/** What X-ray needs to know about twins, without giving it access to the store. */
const xrayApi = {
  /** Keys that exist only in the twin that is not on the page right now. */
  absentKeys() {
    const live = new Set([...document.querySelectorAll('[data-k]')].map((el) => el.dataset.k));
    const out = [];
    for (const twin of twins) {
      const fair = twin.host.dataset.twin === 'f';
      for (const el of (fair ? twin.d : twin.f).content.querySelectorAll('[data-k]')) {
        if (!live.has(el.dataset.k)) out.push({ key: el.dataset.k, fair });
      }
    }
    return out;
  },
  isFair,
};

async function setXray(on, announce) {
  xrayOn = on;
  flags.set('xray', on);
  paint(xrayBtn, on);
  if (!on) {
    xray?.close();
    delete root.dataset.xray;
    if (announce) say('X-ray off.');
    return;
  }
  root.dataset.xray = 'on';
  try {
    xray ??= await import('./xray/xray.js');
  } catch (err) {
    console.error('X-ray could not be loaded', err);
    delete root.dataset.xray;
    paint(xrayBtn, false);
    return;
  }
  if (!xrayOn) return; // switched off again while loading
  const count = xray.open(xrayApi);
  if (announce) say(`X-ray on. ${count} ${count === 1 ? 'element is' : 'elements are'} marked on this page. The cards follow the ribbon.`);
}

function setFairMode(on) {
  setFair(on);
  paint(fairBtn, on);
  if (isLab) {
    // On Lab pages the URL is the only source of truth, so keep it in step.
    const url = new URL(location.href);
    if (on) url.searchParams.set('twin', 'fair');
    else url.searchParams.delete('twin');
    history.replaceState(null, '', url);
  }
  renderTwins(on, 'toggle');
  log('fair-mode', 'toggle', { on });
  say(on ? 'Fair mode on. Each specimen is replaced by its honest twin.' : 'Fair mode off. The deceptive versions are back.');
}

xrayBtn?.addEventListener('click', () => {
  const on = !xrayOn;
  log('x-ray', 'toggle', { on });
  setXray(on, true);
});
fairBtn?.addEventListener('click', () => setFairMode(!isFair()));

/* The ribbon's real height: used for the docked panel and for scroll padding. */
const ribbon = document.querySelector('.hf-ribbon');
if (ribbon) {
  const measure = () => root.style.setProperty('--hf-ribbon-h', `${Math.round(ribbon.getBoundingClientRect().height)}px`);
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(ribbon);
  else addEventListener('resize', measure);
}

/* ---------- guardrails that apply to every page ---------- */

// Forms never submit. (The CSP says form-action 'none' as well.)
document.addEventListener('submit', (event) => event.preventDefault(), true);
// Buttons that are dressed up as links (href="#") must not jump to the top of the page.
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a[href="#"]') : null;
  if (link) event.preventDefault();
});

/* ---------- 3. window.deon ---------- */

window.deon = Object.freeze({
  /** Tallies for this tab's session as a plain object. Safe to JSON.stringify. */
  outcome,
  /** The raw interaction log: what was shown, what was chosen, when. Never typed text. */
  events: () => getLog().slice(),
  /** Forget this session (same as "Start over" on the Receipt). */
  reset: () => resetAll(),
});

/* ---------- boot ---------- */

paint(fairBtn, isFair());
renderTwins(isFair(), 'load');
if (flags.get('xray')) setXray(true, false);
else delete root.dataset.xray;
