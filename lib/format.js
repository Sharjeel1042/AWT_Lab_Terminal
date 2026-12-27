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
  pending: 'bg-white text-ink ring-1 ring-inset ring-ink',
  processing: 'bg-photo text-ink',
  shipped: 'bg-[#CFCFCF] text-ink',
  delivered: 'bg-ink text-white',
  cancelled: 'bg-white text-alert ring-1 ring-inset ring-alert'
};
export const getStatusColor = (status) => STATUS_COLORS[status] || 'bg-line text-ink';

// Message for a failed API call, including the individual validation errors
export const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const messages = data.errors.map((e) => (typeof e === 'string' ? e : e.msg));
    return [...new Set(messages)].join('. ');
  }
  return data?.message || fallback;
};
