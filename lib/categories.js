export const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];

export const categoryHref = (category) =>
  category ? `/products?category=${encodeURIComponent(category)}` : '/products';
