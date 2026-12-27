'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { CATEGORIES, categoryHref } from '@/lib/categories';

const ADMIN_LINKS = [
  ['/admin', 'Dashboard'],
  ['/admin/products', 'Products'],
  ['/admin/orders', 'Orders'],
  ['/admin/users', 'Users'],
];

// "Other" is reachable from the product page; it does not need a place up here
const SHOP_LINKS = CATEGORIES.filter((category) => category !== 'Other').map((category) => [categoryHref(category), category]);

const Navbar = () => {
  const { user, loading, logout } = useAuth();
  const { cartItemCount } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const isCustomer = user && !isAdmin;
  const inAdmin = isAdmin && pathname.startsWith('/admin');
  const leftLinks = inAdmin ? ADMIN_LINKS : SHOP_LINKS;

  const currentHref = pathname === '/products' ? categoryHref(searchParams.get('category')) : pathname;

  const closeAll = () => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
  };

  const handleLogout = () => {
    closeAll();
    logout();
    router.push('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const term = new FormData(e.currentTarget).get('search').trim();
    closeAll();
    router.push(term ? `/products?search=${encodeURIComponent(term)}` : '/products');
  };

  const linkClass = (href) =>
    `caps border-b py-1.5 ${currentHref === href ? 'border-ink font-semibold' : 'border-transparent hover:border-ink'}`;

  const bagLink = (
    <Link href="/cart" onClick={closeAll} className={linkClass('/cart')}>Bag ({cartItemCount})</Link>
  );

  const menuLinks = [
    ...(isAdmin ? ADMIN_LINKS.map(([href, label]) => [href, `Admin ${label.toLowerCase()}`]) : []),
    ['/products', 'All products'],
    ...SHOP_LINKS,
    ...(isAdmin ? [] : [['/wishlist', 'Wishlist']]),
    ...(isCustomer ? [['/orders', 'My orders']] : []),
    ...(!user && !loading ? [['/login', 'Log in'], ['/register', 'Create account']] : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white">
      <nav aria-label="Main" className="gutter grid h-[66px] grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="hidden items-center gap-5 lg:flex">
          {leftLinks.map(([href, label]) => (
            <Link key={href} href={href} onClick={closeAll} className={linkClass(href)}>{label}</Link>
          ))}
        </div>
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-expanded={isMenuOpen}
          aria-controls="menu"
          className="caps py-2 text-left lg:hidden"
        >
          {isMenuOpen ? 'Close' : 'Menu'}
        </button>

        <Link href="/" onClick={closeAll} className="whitespace-nowrap font-logo text-[21px] uppercase leading-none lg:text-[28px]">
          Itwar Bazaar
        </Link>

        <div className="hidden items-center justify-end gap-6 lg:flex">
          <button onClick={() => setIsSearchOpen(!isSearchOpen)} aria-expanded={isSearchOpen} className="caps border-b border-transparent py-1.5 hover:border-ink">
            Search
          </button>
          {user ? (
            <div className="group relative">
              <button className="caps py-1.5">Account</button>
              <div className="invisible absolute right-0 top-full min-w-56 border border-line bg-white py-3 group-focus-within:visible group-hover:visible">
                <p className="truncate px-5 pb-2 text-mute">{user.name}</p>
                {isCustomer && <Link href="/orders" className="caps block px-5 py-2 hover:bg-photo">My orders</Link>}
                <button onClick={handleLogout} className="caps block w-full px-5 py-2 text-left hover:bg-photo">Log out</button>
              </div>
            </div>
          ) : !loading && (
            <Link href="/login" onClick={closeAll} className={linkClass('/login')}>Log in</Link>
          )}
          {isAdmin ? (
            <Link href={inAdmin ? '/' : '/admin'} className="caps border-b border-transparent py-1.5 hover:border-ink">
              {inAdmin ? 'View shop' : 'Admin'}
            </Link>
          ) : (
            <>
              <Link href="/wishlist" onClick={closeAll} className={linkClass('/wishlist')}>Wishlist</Link>
              {bagLink}
            </>
          )}
        </div>
        <div className="text-right lg:hidden">{!isAdmin && bagLink}</div>
      </nav>

      {isSearchOpen && (
        <form onSubmit={handleSearch} role="search" className="gutter hidden gap-4 border-t border-line py-4 lg:flex">
          <input autoFocus type="search" name="search" aria-label="Search products" placeholder="What are you looking for?" className="form-input" />
          <button type="submit" className="btn-primary !py-0">Search</button>
        </form>
      )}

      {isMenuOpen && (
        <div id="menu" className="gutter absolute inset-x-0 top-full h-[calc(100dvh-66px)] overflow-y-auto border-t border-line bg-white pb-10 pt-5 lg:hidden">
          <form onSubmit={handleSearch} role="search" className="mb-4">
            <input type="search" name="search" aria-label="Search products" placeholder="Search products" className="form-input" />
          </form>
          {menuLinks.map(([href, label]) => (
            <Link key={href} href={href} onClick={closeAll} className="block border-b border-line py-3.5 uppercase tracking-[0.05em]">
              {label}
            </Link>
          ))}
          {user && (
            <button onClick={handleLogout} className="block w-full py-3.5 text-left uppercase tracking-[0.05em]">Log out</button>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
