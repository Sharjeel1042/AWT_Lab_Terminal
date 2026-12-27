'use client';

import React, { useState } from 'react';

const isPlaceholder = (url) => !url || /^https?:\/\/placehold\.co\//.test(url);

// A product's photo, or a quiet grey tile when there is none or it fails to load
const ProductImage = ({ src, name = '', className = '' }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  if (isPlaceholder(src) || failedSrc === src) {
    return (
      <div role="img" aria-label={`${name}, no photo`} className={`${className} flex items-center justify-center bg-photo`}>
        <svg viewBox="0 0 24 24" className="w-1/4 max-w-12 text-[#B4B4B4]" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5" />
          <circle cx="15.500" cy="9" r="1.500" />
        </svg>
      </div>
    );
  }

  return (
    <img src={src} alt={name} loading="lazy" onError={() => setFailedSrc(src)} className={`${className} bg-photo object-cover`} />
  );
};

export default ProductImage;
