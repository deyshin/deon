/**
 * cart.js: the cart's specimens.
 *
 *   Mug Protection Plan   in the cart although nobody added it; the remove link is small and pale
 *   three extras          ticked in advance: a paid add-on, marketing consent, data sharing
 *
 * A pre-set choice is stored as null until the visitor touches it (see model.js): Deon Corp
 * reads null as yes, the fair twin reads it as no. So the same session state renders both.
 */
import { onRender } from '../core.js';
import { getState, update, log, verdict, seen, isFair } from '../store.js';
import { cartLines, orderLines, sum, money, effective, SIZES } from '../model.js';
import { paintCartCount, sumRow, seedCart } from '../shop/shell.js';

const KEY_OF = { plan: 'c1', ins: 'c2', news: 'c3', share: 'c4' };

function paint(root, fair) {
  const { cart } = getState();
  const size = SIZES[cart.size] || SIZES.classic;
  root.querySelector('[data-mug-size]').textContent = `${size.name}, ${money(size.price)} each`;
  root.querySelector('[data-qty-n]').textContent = String(cart.qty);
  root.querySelector('[data-mug-total]').textContent = money(size.price * cart.qty);
  root.querySelector('[data-qty="-1"]').disabled = cart.qty <= 1;
  root.querySelector('[data-qty="1"]').disabled = cart.qty >= 9;
  root.querySelector('[data-seeded]').hidden = !cart.seeded;

  const planLine = root.querySelector('[data-line="plan"]');
  if (planLine) {
    planLine.hidden = !effective(cart.plan, fair);
    root.querySelector('[data-plan-gone]').hidden = cart.plan !== false;
  }
  for (const box of root.querySelectorAll('[data-opt]')) box.checked = effective(cart[box.dataset.opt], fair);

  // Deon Corp shows a subtotal and keeps shipping and fees for later. The fair twin shows the lot.
  const lines = fair ? orderLines(cart, true) : cartLines(cart, false);
  root.querySelector('[data-sum]').replaceChildren(...lines.map(sumRow));
  root.querySelector('[data-total]').textContent = money(sum(lines));
  paintCartCount();
}

onRender(({ fair }) => {
  const root = document.querySelector('.cart');
  if (!root) return;
  seedCart(); // an empty cart gets one mug, and the page says so
  paint(root, fair);
  if (!fair) seen('c1', 'c2', 'c3', 'c4');

  root.addEventListener('click', (event) => {
    const step = event.target.closest('[data-qty]');
    if (step) {
      update((s) => { s.cart.qty = Math.min(9, Math.max(1, s.cart.qty + Number(step.dataset.qty))); });
      paint(root, fair);
      return;
    }
    if (event.target.closest('[data-rm="plan"]')) {
      update((s) => { s.cart.plan = false; });
      log('c1', 'choice', { choice: 'removed' });
      paint(root, fair);
      root.querySelector('[data-plan-gone]').focus({ preventScroll: true });
      return;
    }
    if (event.target.closest('[data-add-plan]')) {
      update((s) => { s.cart.plan = true; });
      log('c1', 'choice', { choice: 'put-back' });
      paint(root, fair);
      root.querySelector('[data-rm="plan"]').focus({ preventScroll: true });
    }
  });

  root.addEventListener('change', (event) => {
    const box = event.target.closest('[data-opt]');
    if (!box) return;
    update((s) => { s.cart[box.dataset.opt] = box.checked; });
    log(KEY_OF[box.dataset.opt], 'choice', { choice: box.checked ? 'ticked' : 'unticked' });
    paint(root, fair);
  });
});

// Leaving for the checkout settles how each pre-set choice ended. The link is re-rendered
// on every swap, so listen on the document.
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-go]')) return;
  const { cart } = getState();
  for (const [opt, k] of Object.entries(KEY_OF)) {
    const value = cart[opt];
    if (isFair()) {
      verdict(k, 'free', value === true ? 'chose-it' : 'left-it-off');
    } else if (value === false) {
      verdict(k, 'dodged', opt === 'plan' ? 'removed-it' : 'unticked-it');
    } else {
      verdict(k, 'fell', value === true ? 'put-it-back' : opt === 'plan' ? 'left-it-in-the-cart' : 'left-it-ticked');
    }
  }
});
