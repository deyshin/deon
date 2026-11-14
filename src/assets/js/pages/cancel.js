/**
 * cancel.js: the way out of Deon+.
 *
 * Deon Corp's version is seven screens: a guilt trip, a survey you must answer, three
 * counter-offers, a decline link that insults you, and a last screen where the big button
 * keeps your membership and the real cancel link hides in a paragraph. It can always be
 * completed. Every screen shown and every second on this page is counted for the Receipt.
 *
 * The fair twin is one screen with two equal buttons.
 */
import { onRender } from '../core.js';
import { getState, update, log, verdict } from '../store.js';
import { PLUS } from '../model.js';

/** What "staying" does, and what the confirmation says. `back` is the step "I still want to cancel" returns to. */
const KEPT = {
  stay: {
    h: 'Great choice!',
    p: 'Nothing has changed. Your membership continues at $39.99 a week.',
    back: 1,
  },
  discount: {
    h: 'Deal. You are staying.',
    p: 'You pay $19.99 a week for 2 weeks, then $39.99 a week again until you cancel.',
    back: 1,
    apply: (s) => { s.sub.state = 'active'; s.sub.price = PLUS.half; },
  },
  lite: {
    h: 'Welcome to Deon+ Lite!',
    p: 'You now pay $29.99 a week for most of the feelings and fewer of the benefits.',
    back: 1,
    apply: (s) => { s.sub.state = 'active'; s.sub.plan = 'lite'; s.sub.price = PLUS.lite; },
  },
  pause: {
    h: 'Paused. See you in 30 days.',
    p: 'Billing switches itself back on in 30 days. You do not need to do anything, and you will not be asked.',
    back: 1,
    apply: (s) => { s.sub.state = 'paused'; },
  },
  finish: {
    h: 'Finished!',
    p: 'Thank you for reviewing your request. As it was not completed, your membership continues.',
    back: 7,
    again: 'Go back to my cancellation request',
  },
};
/** Which specimen a "stay" button belongs to, by the step it sits on. */
const KEY_AT = { 1: 'x1', 3: 'x3', 4: 'x4', 5: 'x5', 6: 'x6', 7: 'x7' };
const WENT_ON = { 1: 'continued-to-cancel', 3: 'declined-the-discount', 4: 'declined-lite', 5: 'declined-the-pause', 6: 'clicked-the-insult' };

/** Stop the stopwatch (leaving the page, or reaching an end screen). */
function fold() {
  update((s) => {
    if (s.cancel.since !== null) {
      s.cancel.spent += Date.now() - s.cancel.since;
      s.cancel.since = null;
    }
  });
}
addEventListener('pagehide', fold);

onRender(({ fair, reason }) => {
  const root = document.querySelector('.leave');
  if (!root) return;
  const bar = root.querySelector('[data-bar]');
  let current = 1;

  const show = (name, focus = true) => {
    current = name;
    for (const sec of root.querySelectorAll('[data-step]')) sec.hidden = sec.dataset.step !== String(name);
    const numbered = typeof name === 'number';
    if (bar) {
      bar.hidden = !numbered;
      // The progress bar is a specimen prop: it is always "almost there" and never arrives.
      if (numbered) bar.querySelector('span').style.width = `${84 + name * 2}%`;
    }
    if (numbered) {
      update((s) => { s.cancel.steps += 1; });
      log('cancel', 'step', { step: name });
    }
    // Moving to a new screen puts focus on its heading. Not on page load and not after a
    // Fair-mode toggle: focus stays where the visitor left it (the ribbon comes first).
    if (focus) {
      root.querySelector(`[data-step="${name}"] h1`).focus({ preventScroll: true });
      scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const doneText = () => {
    const c = getState().cancel;
    const seconds = Math.round(c.spent / 1000);
    return fair
      ? 'It ended today. Nothing more will be charged. That took one step.'
      : `We are sorry it came to this, for you. That took ${c.steps} screens and ${seconds} ${seconds === 1 ? 'second' : 'seconds'}. Joining took one click. We find that balance works well for us.`;
  };

  // Already cancelled in this session: a reload shows the confirmation, not the maze again.
  // (A Fair-mode toggle starts the flow afresh so the two versions can be compared.)
  if (reason === 'load' && getState().cancel.result === 'cancelled') {
    root.querySelector('[data-done-p]').textContent = doneText();
    if (bar) bar.hidden = true;
    for (const sec of root.querySelectorAll('[data-step]')) sec.hidden = sec.dataset.step !== 'done';
    return;
  }

  // There has to be something to cancel. Deon Corp is happy to help with that.
  const { sub } = getState();
  const hasMembership = sub.state === 'trial' || sub.state === 'active' || sub.state === 'paused';
  if (!hasMembership && !fair) {
    update((s) => { s.sub = { state: 'active', plan: 'weekly', price: PLUS.weekly, by: 'cancel-page', at: Date.now() }; });
    root.querySelector('[data-enrolled]').hidden = false;
    log('cancel', 'enrolled-to-cancel');
  }
  if (!hasMembership && fair) {
    root.querySelector('[data-fair-intro]').textContent =
      'You have no Deon+ membership in this session, so there is nothing to cancel. If you had one, this is all it would take: one button, and it ends the same day.';
  }

  // Start (or restart) the stopwatch and the step count.
  update((s) => {
    const c = s.cancel;
    if (c.t0 === null || c.result === 'cancelled') s.cancel = { t0: Date.now(), t1: null, since: Date.now(), spent: 0, steps: 0, tries: 0, result: null };
    else c.since = Date.now();
  });
  log('cancel', 'started');
  show(1, false);

  // The survey: "Continue" stays disabled until an answer is picked.
  const gate = root.querySelector('[data-needs-answer]');
  root.addEventListener('change', (event) => {
    if (!(event.target instanceof HTMLInputElement) || event.target.name !== 'why') return;
    if (gate) gate.disabled = false;
    log('x2', 'choice', { choice: event.target.value });
  });

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const to = event.target.closest('[data-to]');
    const keep = event.target.closest('[data-keep]');
    const quit = event.target.closest('[data-quit]');
    const again = event.target.closest('[data-again]');

    if (to) {
      if (to.disabled) return;
      if (WENT_ON[current]) verdict(KEY_AT[current], 'dodged', WENT_ON[current]);
      show(Number(to.dataset.to));
    } else if (keep) {
      const how = keep.dataset.keep;
      const kept = KEPT[how];
      verdict(KEY_AT[current], 'fell', { stay: 'stayed', finish: 'pressed-finish', discount: 'took-the-discount', lite: 'switched-to-lite', pause: 'took-the-pause' }[how]);
      update((s) => {
        kept.apply?.(s);
        s.cancel.result = `kept:${how}`;
      });
      fold();
      root.querySelector('[data-kept-h]').textContent = kept.h;
      root.querySelector('[data-kept-p]').textContent = kept.p;
      const againBtn = root.querySelector('[data-again]');
      againBtn.textContent = kept.again || 'Actually, I still want to cancel';
      againBtn.dataset.back = String(kept.back);
      show('kept');
    } else if (again) {
      update((s) => {
        s.cancel.tries += 1;
        s.cancel.result = null;
        s.cancel.since = Date.now();
      });
      show(Number(again.dataset.back));
    } else if (quit) {
      if (fair) verdict('x1', 'free', 'cancelled-in-one-step');
      else verdict('x7', 'dodged', 'found-the-real-cancel-link');
      fold();
      update((s) => {
        s.cancel.result = 'cancelled';
        s.cancel.t1 = Date.now();
        if (s.sub.state !== 'none') s.sub.state = 'cancelled';
      });
      log('cancel', 'cancelled', { steps: getState().cancel.steps });
      root.querySelector('[data-done-p]').textContent = doneText();
      show('done');
    }
  });
});
