'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import axios from '@/lib/axios';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import ProductImage from '@/components/ProductImage';
import ProductTile from '@/components/ProductTile';
import Spinner from '@/components/Spinner';
import WishlistButton from '@/components/WishlistButton';
import { categoryHref } from '@/lib/categories';
import useAddToCart from '@/lib/useAddToCart';
import { formatPrice, getErrorMessage } from '@/lib/format';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  const { loading: cartLoading } = useCart();
  const addToCart = useAddToCart();
  const { user } = useAuth();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  // Other products from the same category; the page works without them
  useEffect(() => {
    if (!product) return;
    let ignore = false;
    axios.get('/api/products', { params: { category: product.category, limit: 6 } })
      .then((response) => {
        if (!ignore) setRelated(response.data.products.filter((item) => item._id !== product._id).slice(0, 5));
      })
      .catch(() => {});
    return () => { ignore = true; };
  }, [product]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(`/api/products/${id}`);
      setProduct(response.data.product);
    } catch (error) {
      setError(getErrorMessage(error, 'Failed to load product'));
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (error || !product) {
    return (
      <EmptyState title="Product unavailable" text={error}>
        <Link href="/products" className="btn-primary">Browse products</Link>
      </EmptyState>
    );
  }

  return (
    <>
      <div className="grid items-start lg:grid-cols-2">
        <ProductImage
          src={product.imageUrl}
          name={product.name}
          className="aspect-[5/6] w-full"
        />

        <div className="px-4 pt-6 lg:px-14 lg:pt-10">
          <Breadcrumbs trail={[[product.category, categoryHref(product.category)], [product.name]]} />
          <div className="mt-6 flex items-start justify-between gap-6">
            <h1>{product.name}</h1>
            <WishlistButton product={product} className="-m-2 p-2" />
          </div>
          <p className="mt-2 text-lg font-medium">{formatPrice(product.price)}</p>
          <p className="mt-6 max-w-prose leading-relaxed">{product.description}</p>

          {product.stock > 0 && user?.role !== 'admin' && (
            <div className="mt-8 flex gap-2">
              <select
                aria-label="Quantity"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="form-input !h-auto !w-20"
              >
                {[...Array(Math.min(10, product.stock))].map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
              <button onClick={() => addToCart(product, quantity)} disabled={cartLoading} className="btn-primary flex-1 !py-4">
                Add to bag
              </button>
            </div>
          )}
          {product.stock === 0 && <p className="caps mt-8 bg-photo py-4 text-center">Sold out</p>}

          {!user && (
            <p className="mt-3 text-[13px] text-mute">
              <Link href="/login" className="link text-ink">Log in</Link> to add this to your bag.
            </p>
          )}

          <dl className="mt-10 max-w-prose border-t border-line text-sm">
            {[
              ['Availability', product.stock > 0 ? `${product.stock} in stock` : 'Sold out'],
              ['Shipping', 'Free on every order'],
              ...(product.totalSold > 0 ? [['Sold so far', product.totalSold]] : []),
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-line py-3.5">
                <dt className="text-mute">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="gutter mb-5 text-[22px]">More in {product.category}</h2>
          <div className="product-grid">
            {related.map((item) => <ProductTile key={item._id} product={item} />)}
          </div>
        </section>
      )}
    </>
  );
};

export default ProductDetail;
