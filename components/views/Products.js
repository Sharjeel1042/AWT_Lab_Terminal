'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import Pagination from '@/components/Pagination';
import Spinner from '@/components/Spinner';
import useDebouncedValue from '@/lib/useDebouncedValue';
import { PLACEHOLDER_IMAGE, formatPrice, getErrorMessage } from '@/lib/format';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    sort: '-createdAt',
    page: 1
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0
  });

  const router = useRouter();
  const { addToCart, loading: cartLoading } = useCart();
  const { user } = useAuth();

  const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];

  // Wait for typing to stop before asking the server
  const query = useDebouncedValue(filters);

  useEffect(() => {
    let ignore = false; // set when a newer request replaces this one

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await axios.get('/api/products', { params: { ...query, limit: 12 } });
        if (ignore) return;
        setProducts(response.data.products);
        setPagination(response.data.pagination);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, 'Failed to load products. Please try again.'));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchProducts();
    return () => { ignore = true; };
  }, [query]);

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value, page: 1 });
  };

  const handleAddToCart = async (product) => {
    if (!user) {
      alert('Please login to add items to cart');
      router.push('/login');
      return;
    }
    
    const result = await addToCart(product._id, 1);
    alert(result.success ? 'Product added to cart!' : result.error);
  };

  const handlePageChange = (page) => {
    setFilters({ ...filters, page });
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Our Products</h1>
        <p className="text-gray-600">Discover our wide range of quality products</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="grid md:grid-cols-5 gap-4">
          {/* Search */}
          <div>
            <label className="form-label">Search</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search products..."
              className="form-input"
            />
          </div>

          {/* Category */}
          <div>
            <label className="form-label">Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="form-input"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Min Price */}
          <div>
            <label className="form-label">Min Price</label>
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              placeholder="$0"
              className="form-input"
            />
          </div>

          {/* Max Price */}
          <div>
            <label className="form-label">Max Price</label>
            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              placeholder="$1000"
              className="form-input"
            />
          </div>

          {/* Sort */}
          <div>
            <label className="form-label">Sort By</label>
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="form-input"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
              <option value="-name">Name: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Info */}
      <div className="flex justify-between items-center">
        <p className="text-gray-600">
          Showing {products.length} of {pagination.totalProducts} products
        </p>
        <p className="text-gray-600">
          Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}
        </p>
      </div>

      {/* Products Grid */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="alert alert-error text-center">{error}</div>
      ) : products.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product._id} className="card hover:shadow-lg transition-shadow">
              <img 
                src={product.imageUrl || PLACEHOLDER_IMAGE} 
                alt={product.name}
                className="w-full h-48 object-cover rounded-t-lg"
              />
              <div className="card-body">
                <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xl font-bold text-primary-600">
                    {formatPrice(product.price)}
                  </span>
                  <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-sm">
                    {product.category}
                  </span>
                </div>

                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-gray-500">
                    Stock: {product.stock}
                  </span>
                  {product.totalSold > 0 && (
                    <span className="text-sm text-green-600">
                      {product.totalSold} sold
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <Link 
                    href={`/products/${product._id}`}
                    className="btn-secondary w-full text-center block"
                  >
                    View Details
                  </Link>
                  
                  {user?.role !== 'admin' && product.stock > 0 && (
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={cartLoading}
                      className="btn-primary w-full"
                    >
                      Add to Cart
                    </button>
                  )}

                  {product.stock === 0 && (
                    <button disabled className="w-full bg-gray-300 text-gray-500 py-2 px-4 rounded-lg cursor-not-allowed">
                      Out of Stock
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
          <p className="text-gray-500">Try adjusting your filters or search terms</p>
        </div>
      )}

      <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} onChange={handlePageChange} />
    </div>
  );
};

export default Products; 