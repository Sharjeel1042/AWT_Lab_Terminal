import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { useCart } from '@/context/CartContext';
import { getErrorMessage } from '@/lib/format';

export default function useOrderActions(onChanged) {
  const router = useRouter();
  const { addToCart } = useCart();

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      await axios.patch(`/api/orders/${orderId}/cancel`);
      alert('Order cancelled successfully');
    } catch (error) {
      alert('Failed to cancel order: ' + getErrorMessage(error, 'Unknown error'));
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
      alert(`Some items could not be added to your cart:\n${problems.join('\n')}`);
    }
    if (problems.length < order.items.length) router.push('/cart');
  };

  return { cancelOrder, reorder };
}
