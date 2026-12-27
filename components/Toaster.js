'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { NOTIFY_EVENT } from '@/lib/notify';

const Toaster = () => {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const show = (e) => setToast(e.detail);
    window.addEventListener(NOTIFY_EVENT, show);
    return () => window.removeEventListener(NOTIFY_EVENT, show);
  }, []);

  // Each message replaces the one before it and restarts the clock
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.error ? 8000 : 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center p-4">
      {toast && (
        <div
          data-toast
          className={`pointer-events-auto flex max-w-lg items-center gap-5 px-5 py-3.5 text-white ${toast.error ? 'bg-alert' : 'bg-ink'}`}
        >
          <span>{toast.message}</span>
          {toast.href && (
            <Link href={toast.href} onClick={() => setToast(null)} className="shrink-0 underline decoration-2 underline-offset-4">
              {toast.action}
            </Link>
          )}
          <button onClick={() => setToast(null)} aria-label="Dismiss" className="-mr-2 shrink-0 px-2 text-xl leading-none">
            ×
          </button>
        </div>
      )}
    </div>
  );
};

export default Toaster;
