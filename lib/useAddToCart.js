import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { notify } from '@/lib/notify';

export default function useAddToCart() {
  const router = useRouter();
  const { addToCart } = useCart();
  const { user } = useAuth();

  return async (product, quantity = 1) => {
    if (!user) {
      notify('Log in to add things to your bag');
      router.push('/login');
      return;
    }

    const result = await addToCart(product._id, quantity);
    if (result.success) {
      notify(`${quantity > 1 ? `${quantity} × ` : ''}${product.name} added to bag`, { href: '/cart', action: 'View bag' });
    } else {
      notify(result.error, { error: true });
    }
  };
}
