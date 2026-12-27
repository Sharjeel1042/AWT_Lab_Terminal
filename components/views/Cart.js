'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import ProductImage from '@/components/ProductImage';
import Spinner from '@/components/Spinner';
import { formatPrice } from '@/lib/format';

const MAX_PER_ITEM = 50;

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, loadCart, cartTotal, loading, loaded, error } = useCart();
  const router = useRouter();

  if (!loaded && error) {
    return (
      <EmptyState title="Your bag did not load" text={error}>
        <button onClick={loadCart} className="btn-primary">Try again</button>
      </EmptyState>
    );
  }

  if (!loaded) {
    return <Spinner />;
  }

  if (!cart?.items || cart.items.length === 0) {
    return (
      <EmptyState title="Your bag is empty" text="Things you add while browsing are kept here until you check out.">
        <Link href="/products" className="btn-primary">Browse products</Link>
      </EmptyState>
    );
  }

  const hasUnavailable = cart.items.some((item) => !item.inStock);

  return (
    <div className="gutter pt-6">
      <Breadcrumbs trail={[['Bag']]} />
      <h1 className="mt-1.5">Bag ({cart.itemCount})</h1>

      {error && <div className="alert-error mt-6">{error}</div>}

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
        <ul className="border-t border-ink">
          {cart.items.map((item) => (
            <li key={item.productId} className="grid grid-cols-[96px_1fr] gap-x-4 gap-y-3 border-b border-line py-5 sm:grid-cols-[128px_1fr_auto] sm:gap-x-6">
              <ProductImage src={item.imageUrl} name={item.productName} category={item.category} className="aspect-[5/7] w-full" />

              <div className="min-w-0">
                <h2 className="!text-sm !font-normal">
                  <Link href={`/products/${item.productId}`} className="uppercase tracking-[0.05em] hover:underline">{item.productName}</Link>
                </h2>
                <p className="text-mute">{formatPrice(item.price)} each</p>
                {!item.inStock && (
                  <p className="mt-1 font-bold text-alert">
                    {item.availableStock > 0
                      ? `Only ${item.availableStock} left. Lower the quantity to continue.`
                      : 'This item is out of stock. Remove it to continue.'}
                  </p>
                )}
                <div className="mt-3 inline-flex items-center border border-[#8C8C8C]">
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    aria-label={`One less ${item.productName}`}
                    className="h-9 w-9 text-base disabled:cursor-not-allowed disabled:opacity-30"
                    disabled={loading || item.quantity <= 1}
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-bold tabular-nums">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    aria-label={`One more ${item.productName}`}
                    className="h-9 w-9 text-base disabled:cursor-not-allowed disabled:opacity-30"
                    disabled={loading || item.quantity >= Math.min(item.availableStock, MAX_PER_ITEM)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="col-start-2 flex items-center justify-between sm:col-start-3 sm:flex-col sm:items-end">
                <p className="font-medium">{formatPrice(item.total)}</p>
                <button onClick={() => removeFromCart(item.productId)} disabled={loading} className="link text-sm">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>

        <section className="bg-photo p-6 lg:sticky lg:top-24">
          <h2>Summary</h2>
          <dl className="mt-5 space-y-2">
            <div className="flex justify-between">
              <dt>{cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}</dt>
              <dd>{formatPrice(cartTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>Free</dd>
            </div>
          </dl>
          <p className="mt-5 text-2xl font-medium">{formatPrice(cartTotal)}</p>
          <button
            onClick={() => router.push('/checkout')}
            className="btn-primary mt-6 w-full"
            disabled={loading || hasUnavailable}
          >
            Check out
          </button>
          {hasUnavailable && (
            <p className="mt-3 text-sm font-bold text-alert">Some items are not available in the quantity you chose.</p>
          )}
          <Link href="/products" className="link mt-5 inline-block">Keep shopping</Link>
        </section>
      </div>
    </div>
  );
};

export default Cart;
