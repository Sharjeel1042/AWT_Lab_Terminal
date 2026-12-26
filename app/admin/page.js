import ProtectedRoute from '@/components/ProtectedRoute';
import AdminDashboard from '@/components/views/admin/AdminDashboard';

export const metadata = { title: 'Admin Dashboard' };

export default function Page() {
  return (
    <ProtectedRoute adminOnly>
      <AdminDashboard />
    </ProtectedRoute>
  );
}
