import ProtectedRoute from '@/components/ProtectedRoute';
import Cart from '@/components/views/Cart';

export const metadata = { title: 'Cart' };

export default function Page() {
  return (
    <ProtectedRoute>
      <Cart />
    </ProtectedRoute>
  );
}
