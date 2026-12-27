'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from '@/lib/axios';
import Breadcrumbs from '@/components/Breadcrumbs';
import Field from '@/components/Field';
import Pagination from '@/components/Pagination';
import ProductTile from '@/components/ProductTile';
import Spinner from '@/components/Spinner';
import useDebouncedValue from '@/lib/useDebouncedValue';
import { CATEGORIES, categoryHref } from '@/lib/categories';
import { getErrorMessage } from '@/lib/format';

const NO_FILTERS = { minPrice: '', maxPrice: '', sort: '-createdAt' };

// Columns on wide, medium and narrow screens, and the lines drawn in each icon
const VIEWS = [
  { name: 'Large pictures', cols: [3, 2, 1], lines: '' },
  { name: 'Medium pictures', cols: [5, 3, 2], lines: 'M9 1v16' },
  { name: 'Small pictures', cols: [8, 5, 3], lines: 'M9 1v16M1 9h16' },
];

const Products = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  // The category and search live in the address, so they can be linked to and survive a reload
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState(1);
  const [filters, setFilters] = useState(NO_FILTERS);
  // The page belongs to one category and search; choosing another starts again at 1
  const listKey = `${category}|${search}`;
  const [paging, setPaging] = useState({ listKey, page: 1 });
  const page = paging.listKey === listKey ? paging.page : 1;
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0
  });

  // Wait for typing to stop before asking the server
  const query = useDebouncedValue(filters);

  useEffect(() => {
    let ignore = false; // set when a newer request replaces this one

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await axios.get('/api/products', { params: { ...query, category, search, page, limit: 20 } });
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
  }, [query, category, search, page]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPaging({ listKey, page: 1 });
  };

  const handlePageChange = (next) => {
    setPaging({ listKey, page: next });
    window.scrollTo(0, 0);
  };

  const clearAll = () => {
    setFilters(NO_FILTERS);
    setPaging({ listKey, page: 1 });
    router.push('/products');
  };

  const title = search ? `Results for “${search}”` : category || 'All products';
  const [cols, colsMd, colsSm] = VIEWS[view].cols;

  return (
    <>
      <div className="gutter pt-5">
        <Breadcrumbs trail={category || search ? [['Products', '/products'], [search ? 'Search' : category]] : [['Products']]} />
        <h1 className="mt-1.5 break-words">{title}</h1>

        <nav aria-label="Categories" className="-mx-4 mt-3 flex gap-8 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {['', ...CATEGORIES].map((name) => {
            const current = !search && name === category;
            return (
              <Link
                key={name}
                href={categoryHref(name)}
                aria-current={current ? 'page' : undefined}
                className={`caps shrink-0 border-b py-1.5 ${current ? 'border-ink font-semibold' : 'border-transparent text-mute hover:text-ink'}`}
              >
                {name || 'All'}
              </Link>
            );
          })}
        </nav>

        <div className="mt-2.5 flex items-center justify-between border-t border-line py-3">
          <button onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} aria-controls="filters" className="caps font-semibold">
            Filter and order
          </button>
          <div role="group" aria-label="Picture size" className="flex gap-5">
            {VIEWS.map(({ name, lines }, index) => (
              <button
                key={name}
                onClick={() => setView(index)}
                aria-label={name}
                aria-pressed={view === index}
                className={`border-b pb-1 pt-1 ${view === index ? 'border-ink' : 'border-transparent text-[#9A9A9A] hover:text-ink'}`}
              >
                <svg viewBox="0 0 18 18" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.300">
                  <path d={`M1 1h16v16H1z${lines}`} />
                </svg>
              </button>
            ))}
          </div>
        </div>

        {showFilters && (
          <div id="filters" className="grid grid-cols-2 items-end gap-4 pb-6 pt-2 md:max-w-3xl md:grid-cols-[1fr_1fr_1.500fr_auto]">
            <Field label="Lowest price">
              <input type="number" min="0" name="minPrice" value={filters.minPrice} onChange={handleFilterChange} placeholder="$" className="form-input" />
            </Field>
            <Field label="Highest price">
              <input type="number" min="0" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} placeholder="$" className="form-input" />
            </Field>
            <Field label="Order by">
              <select name="sort" value={filters.sort} onChange={handleFilterChange} className="form-input">
                <option value="-createdAt">Newest first</option>
                <option value="createdAt">Oldest first</option>
                <option value="price">Price, low to high</option>
                <option value="-price">Price, high to low</option>
                <option value="name">Name, A to Z</option>
                <option value="-name">Name, Z to A</option>
              </select>
            </Field>
            <button onClick={clearAll} className="btn-secondary h-[2.875rem] !py-0">Clear</button>
          </div>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="gutter"><div className="alert-error">{error}</div></div>
      ) : products.length > 0 ? (
        <div className="product-grid" style={{ '--cols': cols, '--cols-md': colsMd, '--cols-sm': colsSm }}>
          {products.map((product) => <ProductTile key={product._id} product={product} />)}
        </div>
      ) : (
        <div className="gutter py-24 text-center">
          <h2>No products found</h2>
          <p className="mb-7 mt-2 text-mute">Try a shorter search, another category or a wider price range.</p>
          <button onClick={clearAll} className="btn-primary">Show all products</button>
        </div>
      )}

      <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} onChange={handlePageChange} />
    </>
  );
};

export default Products;
