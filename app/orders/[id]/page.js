import ProtectedRoute from '@/components/ProtectedRoute';
import OrderDetail from '@/components/views/OrderDetail';

export const metadata = { title: 'Order Details' };

export default function Page() {
  return (
    <ProtectedRoute>
      <OrderDetail />
    </ProtectedRoute>
  );
}
