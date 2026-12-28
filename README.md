# Itwar Bazaar - Next.js eCommerce (MongoDB Features Demo)

A full-stack Next.js eCommerce application showcasing advanced MongoDB features including aggregation pipelines, transactions, concurrency control, and more.

## 🚀 Quick Start

### Prerequisites
- Node.js 20.9 or higher
- MongoDB running as a **replica set** (needed for transactions): MongoDB Atlas, or a local instance
- Git

### 1. Start MongoDB locally (optional, with Docker)
```bash
docker run -d --name itwaar-mongo -p 27017:27017 -v itwaar-mongo-data:/data/db mongo:7 --replSet rs0 --bind_ip_all
docker exec itwaar-mongo mongosh --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]})'
```

### 2. Environment Setup
Create a `.env` file in the project root:
```env
MONGODB_URI=mongodb://localhost:27017/mern_ecommerce?replicaSet=rs0&directConnection=true
JWT_SECRET=your-secret-key
JWT_EXPIRE=30d
NODE_ENV=development
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000
AUTH_RATE_LIMIT_MAX_REQUESTS=50
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Seed Database (Optional)
```bash
npm run seed
```

### 5. Run the Application
```bash
npm run dev
```

For production:
```bash
npm run build
npm start
```

### 6. Access the Application
- **App**: http://localhost:3000
- **API**: http://localhost:3000/api (same app, served by Next.js route handlers)
- **Admin Dashboard**: http://localhost:3000/admin

## 🌍 Deployment (Vercel + MongoDB Atlas)

1. Create an Atlas cluster (the free tier is a replica set, so transactions work), a database user, and allow
   network access from `0.0.0.0/0`, because Vercel's addresses change.
2. In Vercel, set `MONGODB_URI` (with a database name), a long random `JWT_SECRET` and `JWT_EXPIRE`.
3. Load the sample data once. **This empties the database it points to:**
   `MONGODB_URI='mongodb+srv://...' SEED_ADMIN_PASSWORD='a strong password' npm run seed`
4. Deploy with `npx vercel --prod`.

## 🔐 Test Credentials

### Admin Access
- **Email**: admin@ecommerce.com
- **Password**: admin123 (or the value of `SEED_ADMIN_PASSWORD` when the seed script ran)

### Customer Access
- **Email**: john.doe@example.com
- **Password**: password123

## 🎯 Key Features

### Frontend Features
- ✅ **Home Page** - Landing page with MongoDB features showcase
- ✅ **Product Catalog** - Search, filter, pagination
- ✅ **Authentication** - Login/Register with JWT
- ✅ **Shopping Cart** - Add/remove items, quantity management
- ✅ **Order Management** - Place orders, view history
- ✅ **Admin Dashboard** - Complete admin interface
- ✅ **Responsive Design** - Mobile-friendly with Tailwind CSS

### Backend Features
- ✅ **CRUD Operations** - Complete database operations
- ✅ **Aggregation Pipelines** - Complex data analysis
- ✅ **Transactions** - ACID compliance for orders
- ✅ **Concurrency Control** - OCC & PCC for inventory
- ✅ **Indexing** - Performance optimization
- ✅ **Security** - Input validation, rate limiting, security headers
- ✅ **Sharding Ready** - Horizontal scaling preparation

## 📊 MongoDB Features Demonstrated

1. **CRUD Operations** - Complete Create, Read, Update, Delete
2. **Aggregation Pipelines** - Sales analytics, revenue tracking
3. **Indexing** - Text search, compound indexes, performance
4. **Transactions** - Multi-document ACID transactions
5. **Concurrency Control** - Optimistic & Pessimistic locking
6. **Views** - Sanitized data access
7. **Materialized Views** - Pre-computed analytics
8. **Security** - Injection prevention, validation
9. **Query Optimization** - Efficient database queries
10. **Sharding** - Horizontal scaling readiness

## 📁 Project Structure

```
├── app/                    # Next.js App Router
│   ├── api/               # API route handlers (auth, products, cart, orders, admin)
│   ├── admin/             # Admin pages
│   ├── products/ cart/ checkout/ orders/ login/ register/
│   ├── layout.js          # Root layout (Navbar + providers)
│   └── globals.css        # Tailwind + shared styles
├── components/
│   ├── views/             # Page UIs (client components)
│   ├── Navbar.js
│   └── ProtectedRoute.js
├── context/               # Auth & Cart React contexts
├── lib/
│   ├── api.js             # route() wrapper: rate limit, DB, auth, validation, errors
│   ├── auth.js            # JWT helpers
│   ├── db.js              # Cached MongoDB connection, indexes, views
│   └── cartStore.js       # Cart storage (MongoDB)
├── models/                # Mongoose models
├── scripts/seed.js        # Database seeding
├── scripts/catalogue.js   # The 36 fashion products it loads
└── next.config.js         # Security headers
```

## 🔧 Available Scripts

```bash
npm run dev        # Start the development server
npm run build      # Build for production
npm start          # Start the production server
npm run seed       # Seed database with sample data
```

## 🌟 Technologies Used

### Backend
- **Next.js Route Handlers** - API layer
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **express-validator** - Input validation

### Frontend
- **Next.js (App Router)** - Framework & routing
- **React** - UI library
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Context API** - State management

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/register-admin` - Create another admin (admin)

### Products
- `GET /api/products` - Get products with filters
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/:id` - Get single order
- `PATCH /api/orders/:id/cancel` - Cancel a pending order
- `PATCH /api/orders/:id/status` - Update order status (admin)

### Admin
- `GET /api/admin/dashboard` - Dashboard data
- `GET /api/admin/analytics/sales` - Sales analytics
- `GET /api/admin/system/health` - System health

## 🚨 Common Issues & Solutions

### Port Already in Use
```bash
npx kill-port 3000
```

### Database Connection Issues
1. Check MongoDB URI in `.env`
2. Ensure IP whitelist includes your IP
3. Verify database credentials

### Build Issues
```bash
# Clear the Next.js cache and reinstall
rm -rf .next node_modules
npm install
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## Photos

The demo photos in `public/` were resized and cropped to one portrait format. They come from
[Unsplash](https://unsplash.com/license) (free licence). A few photos from the first, general catalogue are kept
so that older orders still show a picture. New product photos look best as
portrait (5:7) pictures on a plain light background.
