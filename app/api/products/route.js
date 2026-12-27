import { route, json, escapeRegex, getPaging } from '@/lib/api';
import { Product, productValidation } from '@/models/Product';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];
const SORTS = ['createdAt', '-createdAt', 'price', '-price', 'name', '-name', 'totalSold', '-totalSold'];

// Get All Products with Pagination and Search - CRUD Operation (Read)
export const GET = route(async (req) => {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    sort: requestedSort
  } = req.query;
  const sort = SORTS.includes(requestedSort) ? requestedSort : '-createdAt';

  const { page, limit } = getPaging(req.query, 12);

  // Build query with input sanitization - NoSQL Injection Prevention
  const query = { isActive: true };

  if (category && CATEGORIES.includes(category)) {
    query.category = category;
  }

  if (search) {
    // Use regex for partial and case-insensitive match
    query.$or = [
      { name: { $regex: escapeRegex(search), $options: 'i' } },
      { description: { $regex: escapeRegex(search), $options: 'i' } }
    ];
  }

  const priceRange = {};
  if (!isNaN(parseFloat(minPrice))) priceRange.$gte = parseFloat(minPrice);
  if (!isNaN(parseFloat(maxPrice))) priceRange.$lte = parseFloat(maxPrice);
  if (Object.keys(priceRange).length > 0) query.price = priceRange;

  // Pagination options
  const options = {
    page,
    limit,
    sort: `${sort} _id`, // _id keeps pages stable when values are equal
    populate: [],
    lean: true
  };

  // Use pagination plugin
  const products = await Product.paginate(query, options);

  return json({
    message: 'Products retrieved successfully',
    products: products.docs,
    pagination: {
      currentPage: products.page,
      totalPages: products.totalPages,
      totalProducts: products.totalDocs,
      hasNext: products.hasNextPage,
      hasPrev: products.hasPrevPage
    },
    filters: { category, search, minPrice, maxPrice, sort }
  });
}, { optionalAuth: true, errorMessage: 'Failed to retrieve products' });

// Create New Product - CRUD Operation (Create) - Admin Only
export const POST = route(async (req) => {
  const productData = {
    name: req.body.name.trim(),
    description: req.body.description.trim(),
    price: parseFloat(req.body.price),
    category: req.body.category,
    stock: parseInt(req.body.stock),
    imageUrl: req.body.imageUrl || undefined
  };

  const product = new Product(productData);
  await product.save();

  return json({ message: 'Product created successfully', product }, 201);
}, { roles: ['admin'], validate: productValidation.create, errorMessage: 'Failed to create product' });
