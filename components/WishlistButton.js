'use client';

import React from 'react';
import useWishlist from '@/lib/useWishlist';

const WishlistButton = ({ product, className = '' }) => {
  const { ids, toggle } = useWishlist();
  const saved = ids.includes(product._id);

  return (
    <button
      onClick={() => toggle(product._id)}
      aria-pressed={saved}
      aria-label={`Save ${product.name} to wishlist`}
      className={`shrink-0 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round">
        <path d="M12 20.500S3 15 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 15 12 20.500 12 20.500z" />
      </svg>
    </button>
  );
};

export default WishlistButton;
