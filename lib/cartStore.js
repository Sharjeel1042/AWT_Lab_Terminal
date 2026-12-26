// In-memory cart storage (in production, you might use Redis or store in database)
// Kept on globalThis so every route handler shares the same carts and they
// survive hot reloads in development.
const userCarts = globalThis.__userCarts || (globalThis.__userCarts = new Map());

const emptyCart = () => ({ items: [], updatedAt: new Date() });

export const getCartForUser = (userId) => userCarts.get(userId) || emptyCart();

export const saveCartForUser = (userId, cart) => {
  userCarts.set(userId, cart);
};

export const clearCartForUser = (userId) => {
  userCarts.set(userId, emptyCart());
};

export const summarize = (cart) => {
  const cartTotal = cart.items.reduce((sum, item) => sum + item.total, 0);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  return { itemCount, cartTotal: Math.round(cartTotal * 100) / 100 };
};
