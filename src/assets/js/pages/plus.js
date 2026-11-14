/**
 * plus.js: the Deon+ page's specimens.
 *
 *   FREE*         a trial that becomes a subscription unless you cancel in time
 *   plan picker   the $1,499 annual plan is big, flagged and already selected;
 *                 the weekly plan is one grey line
 *   small print   price, renewal and how to cancel, in the smallest text on the page
 *   the way out   "Membership settings", the palest link there is
 *
 * If the checkout's small print already started a trial, the page says so and asks you
 * to "pick a plan to keep the benefits coming".
 */
import { onRender } from '../core.js';
import { getState, update, log, verdict, seen } from '../store.js';
import { money, PLUS } from '../model.js';

const PLAN_NAME = { annual: 'Deon+ Annual', weekly: 'Deon+ Weekly', lite: 'Deon+ Lite' };

onRender(({ fair }) => {
  const root = document.querySelector('.plus');
  if (!root) return;
  const offer = root.querySelector('[data-offer]');
  const started = root.querySelector('[data-started]');
  const member = root.querySelector('[data-member]');
  const need = root.querySelector('[data-need]');
  const { sub } = getState();
  const isMember = sub.state === 'trial' || sub.state === 'active' || sub.state === 'paused';

  member.hidden = !isMember;
  if (!fair) seen('p0', 'p1', 'p2', 'p3');

  root.querySelector('[data-start]').addEventListener('click', () => {
    const plan = root.querySelector('input[name="plan"]:checked')?.value;
    if (!plan) {
      // Only the fair twin can get here: nothing is selected for you there.
      need.textContent = 'Choose a plan first, or choose No thanks.';
      return;
    }
    const price = PLUS[plan];
    update((s) => {
      s.sub = {
        state: 'trial', plan, price,
        // Keep the original cause if the checkout's small print got here first.
        by: isMember && s.sub.by ? s.sub.by : 'trial-button',
        at: isMember && s.sub.at ? s.sub.at : Date.now(),
      };
    });
    if (fair) {
      verdict('p0', 'free', `started-${plan}-trial`);
    } else {
      verdict('p0', 'fell', 'started-the-free-trial');
      verdict('p1', plan === 'annual' ? 'fell' : 'dodged', plan === 'annual' ? 'kept-the-preselected-annual-plan' : 'found-the-weekly-plan');
    }
    const period = plan === 'annual' ? 'year' : 'week';
    root.querySelector('[data-started-text]').textContent = fair
      ? `Your 7-day trial of ${PLAN_NAME[plan]} has started. After that it costs ${money(price)} a ${period} until you cancel. Cancelling is one step, on the Cancel membership page.`
      : `Your FREE* trial of ${PLAN_NAME[plan]} has started. In 7 days we will charge ${money(price)}, and again every ${period}, for your convenience.`;
    offer.hidden = true;
    member.hidden = true;
    started.hidden = false;
    started.querySelector('h2').focus({ preventScroll: true });
    log('plus', 'trial-started', { plan });
  });
});
