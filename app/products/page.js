import { Suspense } from 'react';
import Spinner from '@/components/Spinner';
import Products from '@/components/views/Products';

export const metadata = { title: 'Products' };

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <Products />
    </Suspense>
  );
}
