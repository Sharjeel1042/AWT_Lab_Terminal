export const CATEGORIES = ['Women', 'Men', 'Shoes', 'Bags', 'Accessories'];

export const categoryHref = (category) =>
  category ? `/products?category=${encodeURIComponent(category)}` : '/products';
