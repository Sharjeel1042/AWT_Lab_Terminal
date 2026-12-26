import ProtectedRoute from '@/components/ProtectedRoute';
import AdminProducts from '@/components/views/admin/AdminProducts';

export const metadata = { title: 'Manage Products' };

export default function Page() {
  return (
    <ProtectedRoute adminOnly>
      <AdminProducts />
    </ProtectedRoute>
  );
}
