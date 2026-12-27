import mongoose from 'mongoose';

// Only the product and quantity are stored. Names, prices and stock are always
// read from the product, so a cart can never show outdated values.
const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{
    _id: false,
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 }
  }]
}, { timestamps: true, optimisticConcurrency: true });

export const Cart = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
