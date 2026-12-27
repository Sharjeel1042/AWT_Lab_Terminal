import { Cart } from '@/models/Cart';
import { Product } from '@/models/Product';
import { HttpError, round2 } from '@/lib/api';

export const MAX_PER_ITEM = 50;

// Combine the stored cart with current product data
export const getCartForUser = async (userId) => {
  const cart = await Cart.findOne({ userId }).lean();
  const stored = cart?.items || [];
  const products = await Product.find({
    _id: { $in: stored.map((item) => item.productId) },
    isActive: true
  }).select('name price stock imageUrl category').lean();
  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  const items = stored
    .filter((item) => byId.has(item.productId.toString()))
    .map((item) => {
      const product = byId.get(item.productId.toString());
      return {
        productId: item.productId.toString(),
        productName: product.name,
        price: product.price,
        quantity: item.quantity,
        total: round2(item.quantity * product.price),
        imageUrl: product.imageUrl,
        category: product.category,
        availableStock: product.stock,
        inStock: product.stock >= item.quantity
      };
    });

  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    cartTotal: round2(items.reduce((sum, item) => sum + item.total, 0))
  };
};

// Change one item. getQuantity receives the current quantity (0 when absent) and
// returns the new one; 0 removes the item. Retries when another request changed
// the cart at the same time.
export const setCartItem = async (userId, productId, getQuantity) => {
  for (let attempt = 0; ; attempt++) {
    const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
    const index = cart.items.findIndex((item) => item.productId.toString() === productId);
    const current = index > -1 ? cart.items[index].quantity : 0;
    const quantity = getQuantity(current);

    if (quantity > 0) {
      const product = await Product.findOne({ _id: productId, isActive: true }).select('stock');
      if (!product) throw new HttpError(404, 'Product not found or unavailable');
      if (quantity > MAX_PER_ITEM) {
        throw new HttpError(400, `You can have at most ${MAX_PER_ITEM} of one item in your cart`);
      }
      // Always allow lowering the quantity, even if stock has since dropped further
      if (product.stock < quantity && quantity >= current) {
        const inCart = current ? `, In cart: ${current}` : '';
        throw new HttpError(400, `Insufficient stock. Available: ${product.stock}${inCart}`);
      }
    }

    if (quantity === 0) cart.items.splice(index, 1);
    else if (index > -1) cart.items[index].quantity = quantity;
    else cart.items.push({ productId, quantity });

    try {
      await cart.save();
      return;
    } catch (error) {
      const conflict = error.name === 'VersionError' || error.code === 11000;
      if (!conflict || attempt >= 4) throw error;
    }
  }
};

export const clearCartForUser = (userId, session = null) =>
  Cart.updateOne({ userId }, { $set: { items: [] }, $inc: { __v: 1 } }, { session });
