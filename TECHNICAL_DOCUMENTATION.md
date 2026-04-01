# Technical Documentation - Fashion & Hub

## 📋 Table of Contents
1. [System Architecture](#system-architecture)
2. [API Endpoints](#api-endpoints)
3. [Database Schema](#database-schema)
4. [Security Implementation](#security-implementation)
5. [Frontend Architecture](#frontend-architecture)
6. [Backend Architecture](#backend-architecture)
7. [Configuration](#configuration)
8. [Deployment](#deployment)

## 🏗️ System Architecture

### Architecture Overview
Fashion & Hub follows a **3-tier architecture**:
- **Presentation Layer**: HTML/CSS/JavaScript frontend
- **Application Layer**: Node.js/Express backend API
- **Data Layer**: SQLite database

### Technology Stack
```
Frontend: HTML5, CSS3, JavaScript (ES6+)
Backend: Node.js, Express.js
Database: SQLite3
Development: npm, dotenv
```

### Data Flow Diagram
```
User Request → Express Router → Middleware → Controller → Model → Database
Database Response → Model → Controller → Middleware → Router → HTTP Response → Frontend
```

## 📡 API Endpoints

### Authentication Endpoints

#### POST /register
**Description**: Register a new user
**Request Body**:
```json
{
  "username": "string (required, unique)",
  "email": "string (required, unique, valid email)",
  "password": "string (required, min 6 chars)",
  "confirmPassword": "string (required, must match password)"
}
```
**Response**:
- Success (201): `{"message": "Đăng ký thành công!"}`
- Error (400): `{"message": "Vui lòng nhập đầy đủ thông tin"}`

#### POST /login
**Description**: Authenticate user login
**Request Body**:
```json
{
  "username": "string (required)",
  "password": "string (required)"
}
```
**Response**:
- Success (200): `{"message": "Đăng nhập thành công", "user": {"username": "...", "email": "..."}}`
- Error (401): `{"message": "Sai tài khoản hoặc mật khẩu"}`

### Product Endpoints

#### GET /products
**Description**: Get paginated product list
**Query Parameters**:
- `page`: integer (optional, default: 1)
- `limit`: integer (optional, default: 20)

**Response**:
```json
{
  "products": [
    {
      "id": 1,
      "name": "Product Name",
      "price": 150000,
      "image": "path/to/image.jpg"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalProducts": 100,
    "hasNextPage": true
  }
}
```

#### POST /products
**Description**: Create new product (Admin only)
**Request Body**:
```json
{
  "name": "string (required)",
  "price": "integer (required)",
  "image": "string (optional)"
}
```

#### PUT /products/:id
**Description**: Update product (Admin only)
**Request Body**:
```json
{
  "name": "string (required)",
  "price": "integer (required)",
  "image": "string (optional)"
}
```

#### DELETE /products/:id
**Description**: Delete product (Admin only)

### Cart Endpoints

#### GET /cart
**Description**: Get user's shopping cart
**Query Parameters**:
- `username`: string (required)

**Response**:
```json
[
  {
    "productId": 1,
    "quantity": 2,
    "product": {
      "id": 1,
      "name": "Product Name",
      "price": 150000,
      "image": "path/to/image.jpg"
    }
  }
]
```

#### POST /cart
**Description**: Add item to cart
**Request Body**:
```json
{
  "username": "string (required)",
  "productId": "integer (required)"
}
```

#### PUT /cart/:productId
**Description**: Update cart item quantity
**Query Parameters**:
- `username`: string (required)

**Request Body**:
```json
{
  "quantity": "integer (required, > 0)"
}
```

#### DELETE /cart/:productId
**Description**: Remove item from cart
**Query Parameters**:
- `username`: string (required)

### Admin Endpoints

#### GET /users
**Description**: Get all users (Admin only)
**Response**:
```json
[
  {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "created_at": "2023-01-01T00:00:00.000Z"
  }
]
```

#### GET /user-carts
**Description**: Get all user carts (Admin only)

#### GET /load-more-products
**Description**: Fetch additional products from Yame API

## 🗄️ Database Schema

### Tables Structure

#### users
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes**:
- `username` (UNIQUE)
- `email` (UNIQUE)
- `created_at` (for sorting)

#### products
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  image TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes**:
- `created_at` (for sorting)
- `name` (for search)

#### cart
```sql
CREATE TABLE cart (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (username) REFERENCES users (username) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
  UNIQUE(username, product_id)
);
```

**Indexes**:
- `(username, product_id)` (UNIQUE)
- `username` (for user-specific queries)
- `product_id` (for product-specific queries)

### Relationships
- **users → cart**: One-to-Many (CASCADE delete)
- **products → cart**: One-to-Many (CASCADE delete)

## 🔒 Security Implementation

### Authentication Security
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries
- **Session Management**: Local storage with proper logout

### Security Headers
```javascript
// CORS Configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Security Headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));
```

### Input Validation
```javascript
// Example validation middleware
function validateUserInput(req, res, next) {
  const { username, email, password } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự' });
  }
  
  next();
}
```

## 🎨 Frontend Architecture

### File Structure
```
frontend/
├── css/
│   ├── style.css          # Main stylesheet
│   └── components/        # Component-specific styles
├── js/
│   ├── script.js          # Main application logic
│   ├── auth.js           # Authentication logic
│   ├── cart.js           # Cart functionality
│   ├── products.js       # Product management
│   └── utils.js          # Utility functions
├── images/               # Static assets
└── pages/
    ├── index.html        # Main page
    ├── login.html        # Authentication page
    ├── cart.html         # Shopping cart
    ├── admin.html        # Admin dashboard
    └── database.html     # Database interface
```

### JavaScript Architecture
```javascript
// Modular approach
const App = {
  init: function() {
    this.setupEventListeners();
    this.loadInitialData();
  },
  
  setupEventListeners: function() {
    // Event delegation for dynamic content
    document.addEventListener('click', this.handleGlobalClicks);
  },
  
  handleGlobalClicks: function(event) {
    // Handle dynamic button clicks
  }
};

// API client
const ApiClient = {
  baseURL: '/api',
  
  async get(endpoint) {
    const response = await fetch(`${this.baseURL}${endpoint}`);
    return response.json();
  },
  
  async post(endpoint, data) {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  }
};
```

### Responsive Design
```css
/* Mobile-first approach */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Responsive grid */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

/* Mobile adjustments */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .products-grid {
    grid-template-columns: 1fr;
  }
}
```

## ⚙️ Backend Architecture

### File Structure
```
backend/
├── routes/
│   ├── auth.js          # Authentication routes
│   ├── products.js      # Product routes
│   ├── cart.js          # Cart routes
│   └── admin.js         # Admin routes
├── models/
│   ├── User.js          # User model
│   ├── Product.js       # Product model
│   └── Cart.js          # Cart model
├── middleware/
│   ├── auth.js          # Authentication middleware
│   ├── validation.js    # Input validation
│   └── error.js         # Error handling
├── config/
│   ├── database.js      # Database configuration
│   └── server.js        # Server configuration
└── utils/
    ├── helpers.js       # Utility functions
    └── constants.js     # Application constants
```

### Route Organization
```javascript
// Modular route structure
const express = require('express');
const router = express.Router();

// Authentication routes
router.post('/register', validateRegistration, authController.register);
router.post('/login', validateLogin, authController.login);

// Product routes
router.get('/products', productController.getAll);
router.post('/products', authenticateAdmin, productController.create);
router.put('/products/:id', authenticateAdmin, productController.update);
router.delete('/products/:id', authenticateAdmin, productController.delete);

// Cart routes
router.get('/cart', authenticateUser, cartController.getCart);
router.post('/cart', authenticateUser, cartController.addToCart);
router.put('/cart/:productId', authenticateUser, cartController.updateQuantity);
router.delete('/cart/:productId', authenticateUser, cartController.removeFromCart);

module.exports = router;
```

### Database Models
```javascript
// User Model
class User {
  static create(userData) {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
      db.run(sql, [userData.username, userData.email, userData.password], function(err) {
        if (err) return reject(err);
        resolve({ id: this.lastID, ...userData });
      });
    });
  }
  
  static findByUsername(username) {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM users WHERE username = ?`;
      db.get(sql, [username], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }
}
```

## ⚙️ Configuration

### Environment Variables
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_PATH=./database/shop.db

# Security Configuration
BCRYPT_ROUNDS=10
SESSION_SECRET=your-secret-key

# Frontend Configuration
FRONTEND_URL=http://localhost:3000

# API Configuration
YAME_API_URL=https://yame.vn
YAME_API_TIMEOUT=10000
```

### Database Configuration
```javascript
// Database connection with error handling
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../database/shop.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }
  console.log('Connected to SQLite database.');
});

// Database initialization
function initializeDatabase() {
  // Create tables with proper constraints
  const tables = [
    `CREATE TABLE IF NOT EXISTS users (...)`,
    `CREATE TABLE IF NOT EXISTS products (...)`,
    `CREATE TABLE IF NOT EXISTS cart (...)`
  ];
  
  tables.forEach(sql => {
    db.run(sql, (err) => {
      if (err) console.error('Table creation error:', err);
    });
  });
}
```

### Server Configuration
```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;
```

## 🚀 Deployment

### Development Setup
```bash
# Install dependencies
npm install

# Create database
node backend/config/database.js

# Start development server
npm run dev
```

### Production Deployment
```bash
# Build frontend (if using build tools)
npm run build

# Set environment variables
export NODE_ENV=production
export PORT=3000

# Start production server
npm start
```

### Docker Deployment
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### PM2 Process Management
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start backend/config/server.js --name fashion-hub

# Setup startup script
pm2 startup

# Save current process list
pm2 save
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📊 Monitoring & Logging

### Application Logging
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});
```

### Health Check Endpoint
```javascript
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version
  });
});
```

This technical documentation provides comprehensive guidance for developers working on the Fashion & Hub project, covering all aspects from architecture to deployment.