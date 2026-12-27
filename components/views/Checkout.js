'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import axios from '@/lib/axios';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import Field from '@/components/Field';
import ProductImage from '@/components/ProductImage';
import Spinner from '@/components/Spinner';
import { notify } from '@/lib/notify';
import { formatPrice, getErrorMessage } from '@/lib/format';
import { POSTAL_CODES } from '@/lib/postalCodes';

const Checkout = () => {
  const { cart, cartTotal, clearCart, loadCart, loaded, error: cartError } = useCart();
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    },
    paymentMethod: 'credit_card'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData({
        ...formData,
        shippingAddress: {
          ...formData.shippingAddress,
          [addressField]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!isAuthenticated()) {
      setError('Please login to place an order');
      setLoading(false);
      return;
    }

    try {
      const orderData = {
        shippingAddress: formData.shippingAddress,
        paymentMethod: formData.paymentMethod,
        items: cart.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      };

      const response = await axios.post('/api/orders', orderData);
      
      if (response.data && response.data.order) {
        // Clear cart and redirect to order confirmation
        setOrderPlaced(true);
        await clearCart();
        notify(`Order ${response.data.order.orderNumber} placed`);
        router.push(`/orders/${response.data.order.id}`);
      } else {
        throw new Error('Invalid response from server');
      }
      
    } catch (err) {
      console.error('Order placement error:', err);
      setError(getErrorMessage(err, 'Failed to place order. Please try again.'));
      // Prices or stock may have changed
      if (err.response?.status === 409) loadCart();
    } finally {
      setLoading(false);
    }
  };

  if (!loaded && cartError) {
    return (
      <EmptyState title="Your bag did not load" text={cartError}>
        <button onClick={loadCart} className="btn-primary">Try again</button>
      </EmptyState>
    );
  }

  if (!loaded || orderPlaced) {
    return <Spinner />;
  }

  if (cart.items.length === 0) {
    return (
      <EmptyState title="Nothing to check out" text="Add something to your bag first.">
        <Link href="/products" className="btn-primary">Browse products</Link>
      </EmptyState>
    );
  }

  const address = formData.shippingAddress;
  const postalCode = POSTAL_CODES[address.country];

  return (
    <div className="gutter pt-6">
      <Breadcrumbs trail={[['Bag', '/cart'], ['Checkout']]} />
      <h1 className="mt-1.5">Checkout</h1>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
        <form onSubmit={handleSubmit} className="space-y-10">
          <section>
            <h2>Shipping address</h2>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <Field label="Street address" className="col-span-2">
                <input
                  type="text"
                  name="address.street"
                  autoComplete="street-address"
                  value={address.street}
                  onChange={handleInputChange}
                  className="form-input"
                  minLength={5}
                  maxLength={100}
                  required
                />
              </Field>
              <Field label="City">
                <input
                  type="text"
                  name="address.city"
                  autoComplete="address-level2"
                  value={address.city}
                  onChange={handleInputChange}
                  className="form-input"
                  minLength={2}
                  maxLength={50}
                  required
                />
              </Field>
              <Field label="State or province">
                <input
                  type="text"
                  name="address.state"
                  autoComplete="address-level1"
                  value={address.state}
                  onChange={handleInputChange}
                  className="form-input"
                  minLength={2}
                  maxLength={50}
                  required
                />
              </Field>
              <Field label="Postal code">
                <input
                  type="text"
                  name="address.zipCode"
                  autoComplete="postal-code"
                  value={address.zipCode}
                  onChange={handleInputChange}
                  className="form-input"
                  pattern={postalCode.pattern}
                  placeholder={postalCode.example}
                  title={`For example ${postalCode.example}`}
                  required
                />
              </Field>
              <Field label="Country">
                <select name="address.country" value={address.country} onChange={handleInputChange} className="form-input">
                  <option value="USA">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="Mexico">Mexico</option>
                </select>
              </Field>
            </div>
          </section>

          <fieldset>
            <legend className="text-[15px] font-bold uppercase tracking-[0.03em]">Payment method</legend>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { value: 'credit_card', label: 'Credit card' },
                { value: 'debit_card', label: 'Debit card' },
                { value: 'paypal', label: 'PayPal' },
                { value: 'cash_on_delivery', label: 'Cash on delivery' }
              ].map((method) => (
                <label
                  key={method.value}
                  className="flex cursor-pointer items-center gap-3 border border-[#8C8C8C] px-4 py-3 hover:border-ink has-[:checked]:border-ink has-[:checked]:outline has-[:checked]:outline-1 has-[:checked]:outline-ink"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.value}
                    checked={formData.paymentMethod === method.value}
                    onChange={handleInputChange}
                    className="h-4 w-4 accent-ink"
                  />
                  {method.label}
                </label>
              ))}
            </div>
          </fieldset>

          {error && <div role="alert" className="alert-error">{error}</div>}

          <button type="submit" disabled={loading} className="btn-primary w-full !py-4">
            {loading ? 'Placing order…' : `Place order for ${formatPrice(cartTotal)}`}
          </button>
        </form>

        <section className="bg-photo p-6 max-lg:order-first">
          <h2>Your order</h2>
          <ul className="mt-5 space-y-4">
            {cart.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-4">
                <ProductImage src={item.imageUrl} name={item.productName} category={item.category} className="aspect-[5/7] w-14 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="leading-snug">{item.productName}</p>
                  <p className="text-sm text-mute">{item.quantity} × {formatPrice(item.price)}</p>
                </div>
                <span>{formatPrice(item.total)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-5">
            <div className="flex justify-between"><dt>Shipping</dt><dd>Free</dd></div>
            <div className="flex justify-between"><dt>Tax</dt><dd>$0.00</dd></div>
          </dl>
          <p className="mt-5 flex items-baseline justify-between">
            <span className="font-bold">Total</span>
            <span className="text-xl font-medium">{formatPrice(cartTotal)}</span>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Checkout;
