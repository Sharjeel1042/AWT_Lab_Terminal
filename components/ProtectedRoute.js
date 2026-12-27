'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import EmptyState from '@/components/EmptyState';
import Spinner from '@/components/Spinner';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redirect to login once we know there is no signed-in user
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <Spinner />;
  }

  if (adminOnly && user.role !== 'admin') {
    return (
      <EmptyState title="Admins only" text="Your account does not have access to this page.">
        <Link href="/" className="btn-primary">Go to the shop</Link>
      </EmptyState>
    );
  }

  return children;
};

export default ProtectedRoute;
