export const PLACEHOLDER_IMAGE = 'https://placehold.co/300x300/EEE/31343C?text=No+Image';

export const formatPrice = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

export const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

// 'cash_on_delivery' -> 'cash on delivery'
export const formatLabel = (value) => (value || '').replaceAll('_', ' ');

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800'
};
export const getStatusColor = (status) => STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';

// Message for a failed API call, including the individual validation errors
export const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const messages = data.errors.map((e) => (typeof e === 'string' ? e : e.msg));
    return [...new Set(messages)].join('. ');
  }
  return data?.message || fallback;
};
