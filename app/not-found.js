import Link from 'next/link';
import EmptyState from '@/components/EmptyState';

export const metadata = { title: 'Page Not Found' };

export default function NotFound() {
  return (
    <EmptyState title="Page not found" text="The link may be old or mistyped.">
      <Link href="/products" className="btn-primary">Browse products</Link>
    </EmptyState>
  );
}
