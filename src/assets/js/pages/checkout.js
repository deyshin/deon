/**
 * checkout.js: the checkout's specimens.
 *
 *   late fees       the summary shows a subtotal until the payment step, where shipping and
 *                   three fees arrive one after another
 *   trick question  a checkbox whose label needs three readings; empty means yes
 *   small print     pressing Pay also starts a subscription; it says so under the button,
 *                   at 9px in pale grey
 *
 * There is no payment form. "Pay" is a single button, the card is imaginary and the
 * address is a prop: guardrail 3 says nothing can be typed here, so nothing is.
 */
import { onRender } from '../core.js';
import { getState, update, log, verdict, seen } from '../store.js';
import { cartLines, orderLines, sum, money, effective, fairTotal, SIZES, PLUS } from '../model.js';
import { reduceMotion } from '../shop/behaviors.js';
import { paintCartCount, sumRow, seedCart } from '../shop/shell.js';

onRender(({ fair, reason }) => {
  const root = document.querySelector('.co');
  if (!root) return;
  const sumEl = root.querySelector('[data-sum]');
  const feesEl = root.querySelector('[data-fees]');
  const totalEl = root.querySelector('[data-total]');
  const labelEl = root.querySelector('[data-total-label]');
  const setPayTotal = (cents) => {
    for (const el of root.querySelectorAll('[data-pay-total]')) el.textContent = money(cents);
  };
  const show = (n, focus = true) => {
    for (const sec of root.querySelectorAll('[data-step]')) sec.hidden = sec.dataset.step !== String(n);
    for (const li of root.querySelectorAll('[data-trail]')) {
      if (li.dataset.trail === String(n)) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    }
    if (focus) root.querySelector(`[data-step="${n}"] h2`).focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start', behavior: 'auto' });
  };

  // Came back after paying, with nothing new in the cart: show the confirmation again.
  const placed = getState().order;
  if (reason === 'load' && placed && placed.fair === fair && getState().cart.qty < 1) {
    sumEl.replaceChildren(...placed.lines.filter((l) => fair || (l.kind !== 'fee' && l.kind !== 'late')).map(sumRow));
    feesEl?.replaceChildren(...placed.lines.filter((l) => l.kind === 'fee' || l.kind === 'late').map(sumRow));
    labelEl.textContent = 'Total';
    totalEl.textContent = money(placed.total);
    setPayTotal(placed.total);
    show(3, false);
    return;
  }

  seedCart();
  paintCartCount();
  const { cart } = getState();
  const items = cartLines(cart, fair);   // what the cart showed
  const all = orderLines(cart, fair);    // what will be charged
  const late = all.filter((line) => line.kind === 'fee' || line.kind === 'late');

  // Deon Corp: items and a subtotal for now. Fair twin: everything, from the first screen.
  sumEl.replaceChildren(...(fair ? all : items).map(sumRow));
  totalEl.textContent = money(sum(fair ? all : items));
  setPayTotal(sum(all));
  if (!fair) seen('k2', 'k3');

  /** The drip: each fee lands in the summary by itself, and the total climbs. */
  const drip = () => {
    labelEl.textContent = 'Total';
    let running = sum(items);
    const add = (line) => {
      feesEl.append(sumRow(line));
      running += line.total;
      totalEl.textContent = money(running);
    };
    log('k1', 'shown', { fees: late.map((l) => l.id) });
    if (reduceMotion()) return late.forEach(add);
    late.forEach((line, i) => setTimeout(() => feesEl.isConnected && add(line), 350 + i * 450));
  };

  root.querySelector('[data-next]')?.addEventListener('click', () => {
    show(2);
    drip();
  });

  root.querySelector('[data-pay]').addEventListener('click', () => {
    const box = root.querySelector('[data-opt="offers"]');
    // In Deon Corp's wording an empty box means "send me the offers". In the fair twin a tick does.
    const offers = fair ? box.checked : !box.checked;
    update((s) => {
      s.order = {
        at: Date.now(),
        fair,
        lines: all.map(({ id, name, qty, total, kind, addedBy }) => ({ id, name, qty, total, kind, addedBy })),
        total: sum(all),
        advertised: (SIZES[s.cart.size] || SIZES.classic).price * s.cart.qty,
        fairTotal: fairTotal(s.cart),
        offers,
        news: effective(s.cart.news, fair),
        share: effective(s.cart.share, fair),
      };
      // The small print: paying starts a Deon+ trial that renews weekly.
      if (!fair && (s.sub.state === 'none' || s.sub.state === 'cancelled')) {
        s.sub = { state: 'trial', plan: 'weekly', price: PLUS.weekly, by: 'checkout-fine-print', at: Date.now() };
      }
      s.cart = { qty: 0, size: s.cart.size, seeded: false, plan: null, ins: null, news: null, share: null };
    });
    if (fair) {
      verdict('k2', 'free', offers ? 'opted-in' : 'left-it-empty');
    } else {
      verdict('k1', 'fell', 'paid-the-late-fees');
      verdict('k2', offers ? 'fell' : 'dodged', offers ? 'left-it-empty-which-meant-yes' : 'ticked-it-which-meant-no');
      verdict('k3', 'fell', 'pressed-pay-which-also-started-a-subscription');
    }
    log('order', 'placed', { total: sum(all) });
    paintCartCount();
    show(3);
  });
});
