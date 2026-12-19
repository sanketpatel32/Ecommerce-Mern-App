export const addDecimals = num => {
  return (Math.round(num * 100) / 100).toFixed(2);
};

const calculateTotals = state => {
  //Calculate items price
  state.itemsPrice = addDecimals(
    state.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0)
  );
  //Calculate shipping price
  // Empty carts and orders over 100 ship free.
  state.shippingPrice = addDecimals(!state.cartItems.length || state.itemsPrice > 100 ? 0 : 10);
  //Calculate tax price
  // 15% tax
  state.taxPrice = addDecimals(Number((15 / 100) * state.itemsPrice));
  //Calculate total price
  state.totalPrice = addDecimals(
    Number(state.itemsPrice) +
      Number(state.shippingPrice) +
      Number(state.taxPrice)
  );

  return state;
};

export const loadCart = () => {
  const empty = { cartItems: [], shippingAddress: {}, paymentMethod: 'Razorpay' };
  try {
    const saved = JSON.parse(localStorage.getItem('cart'));
    if (Array.isArray(saved?.cartItems) && saved.cartItems.every(item =>
      typeof item?._id === 'string' && Number.isFinite(item.price) &&
      item.price >= 0 && Number.isInteger(item.qty) && item.qty > 0
    )) {
      const address = saved.shippingAddress;
      const method = saved.paymentMethod;
      return calculateTotals({
        cartItems: saved.cartItems,
        shippingAddress: address && typeof address === 'object' && !Array.isArray(address) ? address : {},
        paymentMethod: typeof method === 'string' && method ? method : empty.paymentMethod
      });
    }
  } catch {
    // A corrupt entry or disabled storage should not prevent the store loading.
  }
  return calculateTotals(empty);
};

export const updateCart = state => {
  calculateTotals(state);
  try {
    localStorage.setItem('cart', JSON.stringify(state));
  } catch {
    // The cart remains usable in this tab when storage is blocked or full.
  }
  return state;
};
