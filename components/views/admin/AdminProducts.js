'use client';

import React, { useState, useEffect, useCallback } from 'react';
import axios from '@/lib/axios';
import Field from '@/components/Field';
import Pagination from '@/components/Pagination';
import ProductImage from '@/components/ProductImage';
import Spinner from '@/components/Spinner';
import { notify } from '@/lib/notify';
import useDebouncedValue from '@/lib/useDebouncedValue';
import { formatPrice, getErrorMessage } from '@/lib/format';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    page: 1
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    stock: '',
    imageUrl: ''
  });

  const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];

  // Wait for typing to stop before asking the server
  const query = useDebouncedValue(filters);

  const fetchProducts = useCallback(async (isStale = () => false) => {
    try {
      const response = await axios.get('/api/products', { params: { ...query, limit: 10 } });
      if (isStale()) return;
      const { products: found, pagination: paging } = response.data;
      // The last item of the last page was deleted: go back to a page that exists
      if (found.length === 0 && query.page > 1) {
        setFilters((prev) => ({ ...prev, page: Math.max(1, paging.totalPages) }));
        return;
      }
      setProducts(found);
      setPagination(paging);
      setError('');
    } catch (err) {
      if (!isStale()) setError(getErrorMessage(err, 'Failed to fetch products'));
    } finally {
      if (!isStale()) setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    fetchProducts(() => stale);
    return () => { stale = true; };
  }, [fetchProducts]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value, page: 1 });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'Electronics',
      stock: '',
      imageUrl: ''
    });
    setEditingProduct(null);
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        category: product.category,
        stock: product.stock.toString(),
        imageUrl: product.imageUrl || ''
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!formData.name || !formData.description || !formData.price || !formData.stock) {
        notify('Please fill in all required fields', { error: true });
        return;
      }

      // Validate description length
      if (formData.description.trim().length < 10) {
        notify('Description must be at least 10 characters long', { error: true });
        return;
      }

      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        name: formData.name.trim(),
        description: formData.description.trim()
      };

      // Validate numeric values
      if (isNaN(productData.price) || productData.price < 0) {
        notify('Please enter a valid price', { error: true });
        return;
      }

      if (isNaN(productData.stock) || productData.stock < 0) {
        notify('Please enter a valid stock quantity', { error: true });
        return;
      }

      if (editingProduct) {
        // Leave stock out unless it was edited, so sales made meanwhile are not overwritten
        if (productData.stock === editingProduct.stock) delete productData.stock;
        await axios.put(`/api/products/${editingProduct._id}`, productData);
        notify('Product updated');
      } else {
        await axios.post('/api/products', productData);
        notify('Product created');
      }

      closeModal();
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      
      notify(getErrorMessage(error, 'Failed to save product'), { error: true });
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return;
    }

    try {
      await axios.delete(`/api/products/${product._id}`);
      notify('Product deleted');
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      notify(getErrorMessage(error, 'Failed to delete product'), { error: true });
    }
  };

  const handleStockUpdate = async (productId, change) => {
    try {
      await axios.patch(`/api/products/${productId}/stock`, {
        quantityChange: change
      });
      fetchProducts();
    } catch (error) {
      console.error('Error updating stock:', error);
      notify(getErrorMessage(error, 'Failed to update stock'), { error: true });
    }
  };

  return (
    <div className="gutter space-y-8 pt-8">
      <div className="flex justify-between items-center">
        <h1>Products</h1>
        <button
          onClick={() => openModal()}
          className="btn-primary"
        >
          Add product
        </button>
      </div>

      {/* Filters */}
      <div>
        <div>
          <div className="grid md:grid-cols-3 gap-4">
            <label className="block">
              <span className="form-label">Search products</span>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by name or description..."
                className="form-input"
              />
            </label>
            <label className="block">
              <span className="form-label">Category</span>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="form-input"
              >
                <option value="">All categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ search: '', category: '', page: 1 })}
                className="btn-secondary"
              >
                Clear filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div>
        <div>
          {error && <div className="alert-error mb-4">{error}</div>}
          {loading ? <Spinner /> : (<>
          <div className="overflow-x-auto">
            <table className="table-plain">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-photo">
                    <td>
                      <ProductImage
                        src={product.imageUrl}
                        name={product.name}
                        category={product.category}
                        className="aspect-[5/7] w-12"
                      />
                    </td>
                    <td>
                      <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-mute max-w-xs truncate">
                          {product.description}
                        </div>
                      </div>
                    </td>
                    <td>
                      {product.category}
                    </td>
                    <td className="font-medium">{formatPrice(product.price)}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStockUpdate(product._id, -1)}
                          aria-label={`One less ${product.name} in stock`}
                          className="h-9 w-9 text-lg font-medium enabled:hover:bg-photo disabled:opacity-30"
                          disabled={product.stock <= 0}
                        >
                          −
                        </button>
                        <span className={`min-w-8 text-center font-medium tabular-nums ${product.stock <= 10 ? 'text-alert' : ''}`}>
                          {product.stock}
                        </span>
                        <button
                          onClick={() => handleStockUpdate(product._id, 1)}
                          aria-label={`One more ${product.name} in stock`}
                          className="h-9 w-9 text-lg font-medium hover:bg-photo"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </td>
                    <td>
                      <div className="flex gap-4">
                        <button
                          onClick={() => openModal(product)}
                          className="link"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="link text-alert hover:!text-ink"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {products.length === 0 && (
            <p className="text-center text-mute py-8">No products found</p>
          )}

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onChange={(page) => setFilters({ ...filters, page })}
          />
          </>)}
        </div>
      </div>

      {/* Product form */}
      {showModal && (
        <div onKeyDown={(e) => e.key === 'Escape' && closeModal()} className="fixed inset-0 !mt-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="product-form-title" className="max-h-full w-full max-w-2xl overflow-y-auto bg-white p-6 sm:p-8">
            <h2 id="product-form-title">{editingProduct ? 'Edit product' : 'Add product'}</h2>
            <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Name" className="sm:col-span-2">
                <input
                  type="text"
                  name="name"
                  autoFocus
                  value={formData.name}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                  minLength="2"
                  maxLength="100"
                  pattern="[^<>]+"
                  title="2 to 100 characters, without &lt; or &gt;"
                />
              </Field>
              <Field
                label="Description"
                hint={`${formData.description.length} of 1000 characters, at least 10`}
                className="sm:col-span-2"
              >
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="form-input"
                  rows="4"
                  required
                  minLength="10"
                  maxLength="1000"
                />
              </Field>
              <Field label="Price in dollars">
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                  min="0"
                  max="999999"
                  step="0.01"
                />
              </Field>
              <Field label="Stock">
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                  min="0"
                  step="1"
                />
              </Field>
              <Field label="Category" className="sm:col-span-2">
                <select name="category" value={formData.category} onChange={handleInputChange} className="form-input" required>
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </Field>
              <Field label="Photo link" hint="Optional. A full web address, or a path in this site such as /products/smart-watch.jpg. Portrait photos on a plain light background look best." className="sm:col-span-2">
                <input
                  type="text"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="https://example.com/image.jpg"
                />
              </Field>
              <div className="flex justify-end gap-3 sm:col-span-2">
                <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editingProduct ? 'Save changes' : 'Save product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts; 