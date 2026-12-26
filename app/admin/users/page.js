import ProtectedRoute from '@/components/ProtectedRoute';
import AdminUsers from '@/components/views/admin/AdminUsers';

export const metadata = { title: 'Manage Users' };

export default function Page() {
  return (
    <ProtectedRoute adminOnly>
      <AdminUsers />
    </ProtectedRoute>
  );
}
