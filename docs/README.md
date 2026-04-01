# Fashion & Hub - E-commerce Application

A modern fashion e-commerce website built with Node.js, Express, and SQLite.

## 🎯 Project Overview

Fashion & Hub is a comprehensive e-commerce platform featuring user authentication, product catalog management, shopping cart functionality, and an admin dashboard. The application follows modern web development practices with a clean separation of concerns between frontend and backend.

## 🌟 Key Features

### 🔐 Authentication System
- User registration and login with secure password hashing
- Session management with local storage
- Role-based access control (Guest, User, Admin)

### 🛍️ Product Management
- Full CRUD operations for products
- Real-time product updates from Yame API
- Search and filter functionality
- Product catalog with pagination

### 🛒 Shopping Cart
- Add/remove products from cart
- Update quantities
- Persistent cart data
- Checkout functionality

### ⚙️ Admin Dashboard
- User management
- Product management
- System statistics
- Database monitoring

## 🛠️ Tech Stack

### Frontend
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Modern styling with responsive design
- **JavaScript ES6+**: Modern JavaScript with async/await
- **Local Storage**: Client-side data persistence

### Backend
- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **SQLite3**: Lightweight database engine

### Development Tools
- **npm**: Package management
- **dotenv**: Environment variable management

## 📁 Project Structure

```
Fashion-Hub/
├── frontend/              # Frontend assets
│   ├── css/              # Stylesheets
│   ├── js/               # Client-side JavaScript
│   ├── images/           # Product and UI images
│   └── pages/            # HTML pages
├── backend/              # Backend application
│   ├── routes/           # API route handlers
│   ├── models/           # Database models
│   ├── middleware/       # Custom middleware
│   ├── config/           # Configuration files
│   └── utils/            # Utility functions
├── SQL/                  # Database scripts
├── database/             # SQLite database files
├── documentation/        # Project documentation
├── SYSTEM_SUMMARY.md     # System overview
├── TECHNICAL_DOCUMENTATION.md # Technical details
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/fashion-hub.git
   cd fashion-hub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npm run setup
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
DB_PATH=./database/shop.db
BCRYPT_ROUNDS=10
SESSION_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000
YAME_API_URL=https://yame.vn
YAME_API_TIMEOUT=10000
```

### Default Admin Account
- **Username**: admin
- **Password**: 123456

## 📡 API Endpoints

### Authentication
- `POST /register` - Register new user
- `POST /login` - User login

### Products
- `GET /products` - Get all products (with pagination)
- `POST /products` - Create new product (Admin only)
- `PUT /products/:id` - Update product (Admin only)
- `DELETE /products/:id` - Delete product (Admin only)

### Cart
- `GET /cart?username={username}` - Get user's cart
- `POST /cart` - Add item to cart
- `PUT /cart/{productId}?username={username}` - Update cart item quantity
- `DELETE /cart/{productId}?username={username}` - Remove item from cart

### Admin
- `GET /users` - Get all users
- `GET /user-carts` - Get all user carts
- `GET /load-more-products` - Fetch products from Yame API

## 🎨 Frontend Pages

### Main Pages
- **index.html**: Main shopping page with product catalog
- **login.html**: User authentication
- **cart.html**: Shopping cart management
- **admin.html**: Admin dashboard
- **database.html**: Database management interface

### Features
- Responsive design that works on desktop and mobile
- Real-time search and filtering
- Smooth animations and transitions
- Accessible user interface

## 🗄️ Database Schema

The application uses SQLite with three main tables:

### Users Table
Stores user registration and authentication information.

### Products Table
Manages the product catalog with images and pricing.

### Cart Table
Handles user shopping cart data with relationships to users and products.

## 🔒 Security Features

- Password hashing with bcrypt
- Input validation and sanitization
- SQL injection prevention with parameterized queries
- CORS configuration for frontend-backend communication
- Session management with proper logout

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker (Future)
```bash
docker build -t fashion-hub .
docker run -p 3000:3000 fashion-hub
```

## 📊 Monitoring

### Health Check
Access `/health` endpoint for application status.

### Logging
Application logs are written to `error.log` and `combined.log` files.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📋 TODO List

- [ ] Implement OAuth authentication (Google, Facebook)
- [ ] Add payment processing (Stripe, PayPal)
- [ ] Mobile app development (React Native)
- [ ] Advanced search with Elasticsearch
- [ ] Real-time features with WebSocket
- [ ] Cloud deployment with AWS/Azure
- [ ] Comprehensive test suite
- [ ] Performance optimization

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- Yame API for product data
- Express.js team for the excellent framework
- SQLite team for the reliable database engine

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Email: support@fashionhub.com
- Documentation: [SYSTEM_SUMMARY.md](./SYSTEM_SUMMARY.md) and [TECHNICAL_DOCUMENTATION.md](./TECHNICAL_DOCUMENTATION.md)

---

**Fashion & Hub** - Where style meets technology! 🛍️✨