import ProtectedRoute from '@/components/ProtectedRoute';
import Orders from '@/components/views/Orders';

export const metadata = { title: 'My Orders' };

export default function Page() {
  return (
    <ProtectedRoute>
      <Orders />
    </ProtectedRoute>
  );
}
