import { useCallback, useSyncExternalStore } from 'react';

// Saved product ids, kept in this browser only
const KEY = 'wishlist';
const CHANGED = 'app:wishlist';

const read = () => {
  try {
    return localStorage.getItem(KEY) || '[]';
  } catch {
    return '[]';
  }
};

const parse = (raw) => {
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

const subscribe = (onChange) => {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
};

export default function useWishlist() {
  const ids = parse(useSyncExternalStore(subscribe, read, () => '[]'));

  const toggle = useCallback((id) => {
    const current = parse(read());
    const next = current.includes(id) ? current.filter((saved) => saved !== id) : [id, ...current];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      return; // storage is blocked in this browser
    }
    window.dispatchEvent(new Event(CHANGED));
  }, []);

  return { ids, toggle };
}
