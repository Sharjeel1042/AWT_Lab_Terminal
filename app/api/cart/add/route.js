import { body } from 'express-validator';
import { route, json } from '@/lib/api';
import { getCartForUser, setCartItem, MAX_PER_ITEM } from '@/lib/cartStore';

// Add Item to Cart
export const POST = route(async (req) => {
  const productId = String(req.body.productId).toLowerCase();
  const quantity = Number(req.body.quantity);

  await setCartItem(req.user._id, productId, (current) => current + quantity);
  const cart = await getCartForUser(req.user._id);

  return json({
    message: 'Item added to cart successfully',
    cartItem: cart.items.find((item) => item.productId === productId),
    cart
  });
}, {
  auth: true,
  validate: [
    body('productId').isMongoId().withMessage('Invalid product ID'),
    body('quantity')
      .isInt({ min: 1, max: MAX_PER_ITEM })
      .withMessage(`Quantity must be between 1 and ${MAX_PER_ITEM}`)
  ],
  errorMessage: 'Failed to add item to cart'
});
