const express = require('express');
const path = require('path');
const db = require('./config/db');
const pageRoutes = require('./routes/pageRoutes');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const adminRoutes = require('./routes/adminRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Import logic for startup initialization
const { fetchYameProducts } = require('./services/yameService');
const { saveProductsToDatabase } = require('./controllers/productController');

const app = express();
const port = 3000;

// Middleware to parse JSON
app.use(express.json());

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/', pageRoutes);
app.use('/', authRoutes);
app.use('/', productRoutes);
app.use('/', cartRoutes);
app.use('/', adminRoutes);
app.use('/', orderRoutes);

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);

  // Initial data setup
  db.get(`SELECT COUNT(*) as count FROM products`, (err, row) => {
    if (!err && row.count === 0) {
      console.log('Product table is empty. Fetching initial products from Yame...');
      fetchYameProducts()
        .then(products => {
          console.log(`Successfully loaded ${products.length} products`);
          saveProductsToDatabase(products);
        })
        .catch(err => console.error('Startup fetch failed:', err.message));
    }
  });
});
