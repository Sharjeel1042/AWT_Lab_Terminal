'use client';

import React from 'react';
import Link from 'next/link';
import ProductImage from '@/components/ProductImage';
import WishlistButton from '@/components/WishlistButton';
import useAddToCart from '@/lib/useAddToCart';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/lib/format';

const NEW_FOR_DAYS = 30;
const isNew = (product) => Date.now() - new Date(product.createdAt).getTime() < NEW_FOR_DAYS * 86400000;

const ProductTile = ({ product }) => {
  const addToCart = useAddToCart();
  const { loading } = useCart();
  const { user } = useAuth();

  const soldOut = product.stock === 0;
  const badge = soldOut ? 'Sold out' : isNew(product) ? 'New' : null;

  return (
    <article className="group min-w-0">
      <div className="relative">
        <Link href={`/products/${product._id}`} tabIndex={-1} aria-hidden="true">
          <ProductImage src={product.imageUrl} name={product.name} className="aspect-[5/7] w-full" />
        </Link>
        {/* Quick add for mouse and keyboard; on touch the product page is one tap away */}
        {!soldOut && user?.role !== 'admin' && (
          <button
            onClick={() => addToCart(product)}
            disabled={loading}
            aria-label={`Add ${product.name} to bag`}
            className="caps absolute inset-x-0 bottom-0 bg-white/95 py-3.5 font-medium opacity-0 transition-opacity hover:bg-ink hover:text-white focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden"
          >
            Add to bag
          </button>
        )}
      </div>

      <div className="px-3 pt-3 lg:px-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 truncate text-sm uppercase tracking-[0.05em]">
            <Link href={`/products/${product._id}`}>{product.name}</Link>
          </h3>
          <WishlistButton product={product} className="-m-1.5 p-1.5" />
        </div>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="text-sm font-medium">{formatPrice(product.price)}</p>
          {badge && (
            <span className={`px-2 py-0.5 text-[11px] uppercase tracking-[0.05em] ${soldOut ? 'bg-photo' : 'bg-ink text-white'}`}>
              {badge}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs uppercase tracking-[0.05em] text-mute">
          {product.category}
          {product.stock > 0 && product.stock <= 10 && ` | Only ${product.stock} left`}
        </p>
      </div>
    </article>
  );
};

export default ProductTile;
