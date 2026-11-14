/**
 * model.js: Deon Corp's price list and the arithmetic behind the cart, the checkout and the
 * Receipt. Pure functions, no DOM, no storage. Every amount is in fictional cents.
 */

export const SIZES = {
  classic: { name: 'Classic', price: 1999, ml: 325 },
  grande: { name: 'Grande', price: 2596, ml: 400 },
  colossal: { name: 'Colossal', price: 2670, ml: 394 },
};

/** Extras Deon Corp adds for you. In Fair mode they are offered, not added. */
export const EXTRAS = {
  plan: { name: 'Mug Protection Plan', price: 799, how: 'sneaked' },
  ins: { name: 'Spill Insurance', price: 499, how: 'prechecked' },
};

export const SHIPPING = 400;

/** The fees that appear at the last step of the checkout. Fair mode has none of them. */
export const FEES = [
  { id: 'service', name: 'Service fee', price: 399 },
  { id: 'convenience', name: 'Convenience fee', price: 249 },
  { id: 'feefee', name: 'Fee fee', price: 199 },
];

export const PLUS = { weekly: 3999, annual: 149900, lite: 2999, half: 1999, trialDays: 7 };

export const money = (cents) =>
  '$' + (cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/**
 * A pre-set choice is null until the visitor touches it. Deon Corp reads "untouched" as yes;
 * the fair twin reads it as no. An explicit true or false is respected in both modes.
 */
export const effective = (value, fair) => (value === null || value === undefined ? !fair : value);

/** The lines in the cart right now. */
export function cartLines(cart, fair) {
  const size = SIZES[cart.size] || SIZES.classic;
  const lines = [];
  if (cart.qty > 0) {
    lines.push({
      id: 'mug', kind: 'item', name: `The Deon Mug, ${size.name}`,
      qty: cart.qty, price: size.price, total: size.price * cart.qty,
      addedBy: cart.seeded ? 'site' : 'visitor',
    });
    for (const id of ['plan', 'ins']) {
      if (!effective(cart[id], fair)) continue;
      const chosen = cart[id] === true;
      lines.push({
        id, kind: chosen ? 'chosen' : EXTRAS[id].how, name: EXTRAS[id].name,
        qty: 1, price: EXTRAS[id].price, total: EXTRAS[id].price,
        addedBy: chosen ? 'visitor' : 'site',
      });
    }
  }
  return lines;
}

export const sum = (lines) => lines.reduce((total, line) => total + line.total, 0);

/** Cart lines plus what the checkout adds: shipping always, the three fees unless fair. */
export function orderLines(cart, fair) {
  const lines = cartLines(cart, fair);
  if (!lines.length) return lines;
  lines.push({ id: 'shipping', kind: fair ? 'shipping' : 'late', name: 'Shipping', qty: 1, price: SHIPPING, total: SHIPPING, addedBy: 'site' });
  if (!fair) {
    for (const fee of FEES) lines.push({ id: fee.id, kind: 'fee', name: fee.name, qty: 1, price: fee.price, total: fee.price, addedBy: 'site' });
  }
  return lines;
}

/** What an honest shop would have charged for the same deliberate choices. */
export function fairTotal(cart) {
  const size = SIZES[cart.size] || SIZES.classic;
  if (!cart.qty) return 0;
  let total = size.price * cart.qty + SHIPPING;
  for (const id of ['plan', 'ins']) if (cart[id] === true) total += EXTRAS[id].price;
  return total;
}
