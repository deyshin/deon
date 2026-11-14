/**
 * mug.js: the product page's specimens.
 *
 *   buy box   the same 09:59 countdown, restarted; stock and "in carts" numbers re-rolled
 *   sizes     three sizes in three units with three ways of stating a price
 *   reviews   static markup; nothing to wire
 */
import { onRender } from '../core.js';
import { getState, update, log, verdict, seen } from '../store.js';
import { ticker, jitter } from '../shop/behaviors.js';

onRender(({ fair }) => {
  if (!fair) {
    ticker(document.querySelector('[data-clock]'), { from: 599, loop: true }); // and again after 00:00, forever
    jitter(document.querySelector('[data-stock]'), { min: 1, max: 4, every: [2600, 4200] });
    jitter(document.querySelector('[data-carts]'), { min: 9, max: 31, every: [2200, 3800] });
    seen('m1', 'm2', 'm3', 'm5');
  }
  // The size that is in the session stays selected across swaps and visits.
  const { cart } = getState();
  for (const radio of document.querySelectorAll('input[name="size"]')) {
    radio.checked = radio.value === cart.size;
    radio.addEventListener('change', () => {
      update((s) => { s.cart.size = radio.value; });
      log('m4', 'choice', { choice: radio.value });
    });
  }
});

// "Add to cart" is a plain link to /cart; this only records what was added on the way.
document.querySelector('[data-add]')?.addEventListener('click', () => {
  const size = document.querySelector('input[name="size"]:checked')?.value || 'classic';
  update((s) => {
    s.cart.qty = s.cart.seeded ? 1 : s.cart.qty + 1;
    s.cart.seeded = false;
    s.cart.size = size;
  });
  // Colossal is the dearest size and holds less than Grande. Picking it is what the layout is for.
  verdict('m4', size === 'colossal' ? 'fell' : 'dodged', `picked-${size}`);
  log('cart', 'add', { size });
});
