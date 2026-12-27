import { body } from 'express-validator';
import { route, json, isObjectId, HttpError } from '@/lib/api';
import { getCartForUser, setCartItem, MAX_PER_ITEM } from '@/lib/cartStore';

const setExistingItem = async (req, quantity) => {
  if (!isObjectId(req.params.productId)) {
    throw new HttpError(400, 'Invalid product ID format');
  }

  await setCartItem(req.user._id, req.params.productId.toLowerCase(), (current) => {
    if (!current) throw new HttpError(404, 'Item not found in cart');
    return quantity;
  });

  return json({
    message: quantity === 0 ? 'Item removed from cart' : 'Cart updated successfully',
    cart: await getCartForUser(req.user._id)
  });
};

// Update Cart Item Quantity (0 removes the item)
export const PUT = route((req) => setExistingItem(req, Number(req.body.quantity)), {
  auth: true,
  validate: [
    body('quantity')
      .isInt({ min: 0, max: MAX_PER_ITEM })
      .withMessage(`Quantity must be between 0 and ${MAX_PER_ITEM}`)
  ],
  errorMessage: 'Failed to update cart'
});

// Remove Item from Cart
export const DELETE = route((req) => setExistingItem(req, 0), {
  auth: true,
  errorMessage: 'Failed to remove item from cart'
});
