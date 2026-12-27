'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from '@/lib/axios';
import EmptyState from '@/components/EmptyState';
import ProductTile from '@/components/ProductTile';
import Spinner from '@/components/Spinner';
import { categoryHref } from '@/lib/categories';

// Category, picture, and which part of the picture to keep in view
const FEATURES = [
  ['Clothing', '/site/store.jpg', 'object-center'],
  ['Electronics', '/products/galaxy-s23.jpg', 'object-center'],
];

const Row = ({ title, products, className = '' }) => (
  <section className="mt-14">
    <div className="gutter mb-5 flex items-baseline justify-between gap-4">
      <h2 className="text-[22px]">{title}</h2>
      <Link href="/products" className="caps link">View all</Link>
    </div>
    <div className={`product-grid ${className}`}>
      {products.map((product) => <ProductTile key={product._id} product={product} />)}
    </div>
  </section>
);

const Home = () => {
  const [products, setProducts] = useState([]);
  const [bestSelling, setBestSelling] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsResponse, bestSellingResponse] = await Promise.all([
          axios.get('/api/products?limit=10'),
          axios.get('/api/products/best-selling?limit=5')
        ]);

        setProducts(productsResponse.data.products || []);
        setBestSelling(bestSellingResponse.data.products || []);
        setError(null);
      } catch (error) {
        console.error('Error fetching home data:', error);
        setError('Failed to load products. Please try again later.');
        setProducts([]);
        setBestSelling([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <>
      <section className="relative h-[62vh] min-h-[420px] bg-photo lg:h-[calc(100vh-99px)]">
        <img src="/site/hero.jpg" alt="" className="h-full w-full object-cover object-[60%_70%]" />
        <div className="gutter absolute inset-x-0 top-0 pt-10 lg:pt-14">
          <h1 className="text-[34px] !font-medium lg:text-[52px]">New in</h1>
          <Link href="/products" className="btn-primary mt-5">Shop all</Link>
        </div>
      </section>

      {loading ? <Spinner /> : error ? (
        <EmptyState title="Products did not load" text={error}>
          <button onClick={() => window.location.reload()} className="btn-primary">Try again</button>
        </EmptyState>
      ) : (
        <>
          {bestSelling.length > 0 && (
            // Five fill a wide row; on two columns the fifth would sit alone
            <Row title="Best sellers" products={bestSelling} className="max-md:[&>*:nth-child(5)]:hidden" />
          )}

          <section className="mt-16 grid gap-1 md:grid-cols-2">
            {FEATURES.map(([category, image, position]) => (
              <Link key={category} href={categoryHref(category)} className="group relative block h-[52vw] min-h-[320px] max-h-[640px] overflow-hidden bg-ink">
                <img src={image} alt="" className={`h-full w-full object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-65 ${position}`} />
                <span className="absolute bottom-7 left-4 border-b border-white pb-1 text-xl font-medium uppercase tracking-[0.04em] text-white lg:left-12">
                  {category}
                </span>
              </Link>
            ))}
          </section>

          {products.length > 0 && <Row title="Just arrived" products={products} />}
        </>
      )}
    </>
  );
};

export default Home;
