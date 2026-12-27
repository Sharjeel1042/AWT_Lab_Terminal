import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { useCart } from '@/context/CartContext';
import { notify } from '@/lib/notify';
import { getErrorMessage } from '@/lib/format';

export default function useOrderActions(onChanged) {
  const router = useRouter();
  const { addToCart } = useCart();

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      await axios.patch(`/api/orders/${orderId}/cancel`);
      notify('Order cancelled');
    } catch (error) {
      notify(getErrorMessage(error, 'The order could not be cancelled. Please try again.'), { error: true });
    }
    onChanged();
  };

  // Put the items of a past order back in the cart
  const reorder = async (order) => {
    const problems = [];
    for (const item of order.items) {
      const result = item.productId
        ? await addToCart(item.productId._id, item.quantity)
        : { success: false, error: 'Product no longer exists' };
      if (!result.success) problems.push(`${item.productName}: ${result.error}`);
    }
    if (problems.length > 0) {
      notify(`Not added to your bag. ${problems.join('. ')}`, { error: true });
    }
    if (problems.length < order.items.length) router.push('/cart');
  };

  return { cancelOrder, reorder };
}
