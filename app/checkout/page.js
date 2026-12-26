import ProtectedRoute from '@/components/ProtectedRoute';
import Checkout from '@/components/views/Checkout';

export const metadata = { title: 'Checkout' };

export default function Page() {
  return (
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  );
}
