const sqlite3 = require('sqlite3').verbose();

// Create database and tables
const db = new sqlite3.Database('./shop.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
    return;
  }
  console.log('Connected to SQLite database.');
});

// Create tables
db.serialize(() => {
  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (err) {
      console.error('Error creating users table:', err);
    } else {
      console.log('Users table created successfully');

      // Insert default admin user
      db.run(`INSERT OR IGNORE INTO users (username, email, password) VALUES (?, ?, ?)`,
        ['admin', 'admin@shop.com', '123456'], (err) => {
          if (err) {
            console.error('Error inserting admin user:', err);
          } else {
            console.log('Admin user created: admin / 123456');
          }
        });
    }
  });

  // Create products table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    image TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (err) {
      console.error('Error creating products table:', err);
    } else {
      console.log('Products table created successfully');
    }
  });

  // Create cart table
  db.run(`CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (username) REFERENCES users (username) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    UNIQUE(username, product_id)
  )`, (err) => {
    if (err) {
      console.error('Error creating cart table:', err);
    } else {
      console.log('Cart table created successfully');
    }
  });

  console.log('\nDatabase schema:');
  console.log('================');
  console.log('users: id, username, email, password, created_at');
  console.log('products: id, name, price, image, created_at');
  console.log('cart: id, username, product_id, quantity, created_at');
  console.log('\nDatabase created successfully!');
  console.log('Run: node create_database.js to recreate database');
  console.log('Run: node server.js to start the application');
});

db.close((err) => {
  if (err) {
    console.error('Error closing database:', err.message);
  } else {
    console.log('Database connection closed.');
  }
});