import { body } from 'express-validator';
import { route, json } from '@/lib/api';
import { getCartForUser, saveCartForUser, summarize } from '@/lib/cartStore';
import { Product } from '@/models/Product';

// Add Item to Cart
export const POST = route(async (req) => {
  const { productId, quantity } = req.body;
  const userId = req.user._id.toString();

  // Verify product exists and is available
  const product = await Product.findOne({
    _id: productId,
    isActive: true
  }).select('name price stock imageUrl');

  if (!product) {
    return json({ message: 'Product not found or unavailable' }, 404);
  }

  // Check stock availability
  if (product.stock < quantity) {
    return json({ message: `Insufficient stock. Available: ${product.stock}` }, 400);
  }

  const cart = getCartForUser(userId);

  // Check if item already exists in cart
  const existingItemIndex = cart.items.findIndex(item => item.productId === productId);

  if (existingItemIndex > -1) {
    // Update quantity if item exists
    const newQuantity = cart.items[existingItemIndex].quantity + quantity;

    if (product.stock < newQuantity) {
      return json({
        message: `Insufficient stock. Available: ${product.stock}, In cart: ${cart.items[existingItemIndex].quantity}`
      }, 400);
    }

    cart.items[existingItemIndex].quantity = newQuantity;
    cart.items[existingItemIndex].total = newQuantity * product.price;
  } else {
    // Add new item to cart
    cart.items.push({
      productId,
      productName: product.name,
      price: product.price,
      quantity,
      total: quantity * product.price,
      imageUrl: product.imageUrl
    });
  }

  cart.updatedAt = new Date();
  saveCartForUser(userId, cart);

  return json({
    message: 'Item added to cart successfully',
    cartItem: cart.items.find(item => item.productId === productId),
    cartSummary: summarize(cart)
  });
}, {
  auth: true,
  validate: [
    body('productId').isMongoId().withMessage('Invalid product ID'),
    body('quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50')
  ],
  errorMessage: 'Failed to add item to cart'
});
