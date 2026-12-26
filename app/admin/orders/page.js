import ProtectedRoute from '@/components/ProtectedRoute';
import AdminOrders from '@/components/views/admin/AdminOrders';

export const metadata = { title: 'Manage Orders' };

export default function Page() {
  return (
    <ProtectedRoute adminOnly>
      <AdminOrders />
    </ProtectedRoute>
  );
}
