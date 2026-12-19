import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCart, updateCart } from '../frontend/src/utils/cartUtils.js';

const item = { _id: 'one', price: 50, qty: 2 };
const storage = {
  setItem(key, value) { this[key] = value; },
  getItem(key) { return this[key]; }
};
Object.defineProperty(globalThis, 'localStorage', { value: storage });

test('removing the last product leaves no shipping charge', () => {
  const cart = updateCart({ cartItems: [] });
  assert.equal(cart.totalPrice, '0.00');
  assert.equal(JSON.parse(storage.cart).shippingPrice, '0.00');
});

test('shipping applies through 100 and is free above that amount', () => {
  const cart = updateCart({ cartItems: [item] });
  assert.equal(cart.itemsPrice, '100.00');
  assert.equal(cart.shippingPrice, '10.00');
  assert.equal(cart.taxPrice, '15.00');
  assert.equal(cart.totalPrice, '125.00');
  assert.equal(updateCart({ cartItems: [{ ...item, qty: 3 }] }).totalPrice, '172.50');
});

test('keeps the in-memory cart when browser storage is full', () => {
  const original = storage.setItem;
  storage.setItem = () => { throw new Error('quota exceeded'); };
  try {
    assert.equal(updateCart({ cartItems: [item] }).totalPrice, '125.00');
  } finally {
    storage.setItem = original;
  }
});

test('recomputes old totals without discarding the shipping address', () => {
  storage.cart = JSON.stringify({
    cartItems: [item], shippingAddress: { city: 'Surat' }, totalPrice: '0.00'
  });
  const cart = loadCart();
  assert.equal(cart.shippingAddress.city, 'Surat');
  assert.equal(cart.totalPrice, '125.00');
});

test('starts empty when the saved cart is missing or corrupt', () => {
  for (const value of [null, '{', '{}', '{"cartItems":[null]}']) {
    storage.cart = value;
    assert.deepEqual(loadCart().cartItems, []);
    assert.equal(loadCart().totalPrice, '0.00');
  }
});

test('ignores malformed checkout details without dropping valid products', () => {
  storage.cart = JSON.stringify({
    cartItems: [item], shippingAddress: 'invalid', paymentMethod: {}
  });
  const cart = loadCart();
  assert.deepEqual(cart.shippingAddress, {});
  assert.equal(cart.paymentMethod, 'Razorpay');
  assert.equal(cart.cartItems.length, 1);
});
