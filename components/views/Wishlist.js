'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from '@/lib/axios';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import ProductTile from '@/components/ProductTile';
import Spinner from '@/components/Spinner';
import useWishlist from '@/lib/useWishlist';

const Wishlist = () => {
  const { ids } = useWishlist();
  const [products, setProducts] = useState({}); // id -> product, or null when it is gone
  const key = ids.join(',');

  useEffect(() => {
    let ignore = false;
    const missing = key.split(',').filter((id) => id && !(id in products));
    if (missing.length === 0) return;

    Promise.all(missing.map((id) =>
      axios.get(`/api/products/${id}`).then((response) => [id, response.data.product]).catch(() => [id, null])
    )).then((entries) => {
      if (!ignore) setProducts((current) => ({ ...current, ...Object.fromEntries(entries) }));
    });
    return () => { ignore = true; };
  }, [key]);

  if (ids.some((id) => !(id in products))) return <Spinner />;

  const saved = ids.map((id) => products[id]).filter(Boolean);

  if (saved.length === 0) {
    return (
      <EmptyState title="Your wishlist is empty" text="Tap the heart on a product to save it here, on this device.">
        <Link href="/products" className="btn-primary">Browse products</Link>
      </EmptyState>
    );
  }

  return (
    <>
      <div className="gutter pb-6 pt-6">
        <Breadcrumbs trail={[['Wishlist']]} />
        <h1 className="mt-2">Wishlist</h1>
      </div>
      <div className="product-grid">
        {saved.map((product) => <ProductTile key={product._id} product={product} />)}
      </div>
    </>
  );
};

export default Wishlist;
