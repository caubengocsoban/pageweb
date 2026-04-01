const db = require('../config/db');
const { fetchYameProducts } = require('../services/yameService');

// Helper: Save products to database
function saveProductsToDatabase(productsArray) {
  if (!productsArray || productsArray.length === 0) return;
  const stmt = db.prepare(`INSERT OR IGNORE INTO products (name, price, image) VALUES (?, ?, ?)`);
  productsArray.forEach(product => {
    stmt.run([product.name, product.price, product.image]);
  });
  stmt.finalize();
}

exports.getProducts = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const minPrice = parseInt(req.query.minPrice) || 0;
  const maxPrice = parseInt(req.query.maxPrice) || 999999999;
  const offset = (page - 1) * limit;

  db.get(`SELECT COUNT(*) as count FROM products WHERE price >= ? AND price <= ?`, [minPrice, maxPrice], (err, row) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    
    const totalProducts = row ? row.count : 0;
    const totalPages = Math.ceil(totalProducts / limit);

    db.all(`SELECT id, name, price, image FROM products WHERE price >= ? AND price <= ? ORDER BY id DESC LIMIT ? OFFSET ?`, 
      [minPrice, maxPrice, limit, offset], (err, rows) => {
      if (err) return res.status(500).json({ message: 'Lỗi server' });
      
      res.json({
        products: rows,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalProducts: totalProducts,
          hasNextPage: page < totalPages
        }
      });
    });
  });
};

exports.getRecommendations = (req, res) => {
  db.all(`SELECT id, name, price, image FROM products ORDER BY RANDOM() LIMIT 4`, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    res.json(rows);
  });
};

exports.getProductById = (req, res) => {
  const id = parseInt(req.params.id);
  db.get(`SELECT id, name, price, image FROM products WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    if (!row) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json(row);
  });
};

exports.createProduct = (req, res) => {
  const { name, price, image } = req.body;
  if (!name || !price) return res.status(400).json({ message: 'Tên và giá sản phẩm là bắt buộc' });
  const img = image || './image/placeholder.jpg';
  
  db.run(`INSERT INTO products (name, price, image) VALUES (?, ?, ?)`,
    [name, parseInt(price), img],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ message: 'Tên sản phẩm đã tồn tại' });
        }
        return res.status(500).json({ message: 'Lỗi server' });
      }
      res.status(201).json({ id: this.lastID, name, price: parseInt(price), image: img });
    });
};

exports.updateProduct = (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, image } = req.body;
  if (!name || !price) return res.status(400).json({ message: 'Tên và giá sản phẩm là bắt buộc' });
  const img = image || './image/placeholder.jpg';

  db.run(`UPDATE products SET name = ?, price = ?, image = ? WHERE id = ?`,
    [name, price, img, id],
    function(err) {
      if (err) return res.status(500).json({ message: 'Lỗi server' });
      if (this.changes === 0) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });
      res.json({ message: 'Cập nhật sản phẩm thành công' });
    });
};

exports.deleteProduct = (req, res) => {
  const id = parseInt(req.params.id);
  db.run(`DELETE FROM products WHERE id = ?`, [id], function(err) {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    if (this.changes === 0) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });
    res.json({ message: 'Sản phẩm đã được xóa' });
  });
};

exports.loadMoreYame = async (req, res) => {
  try {
    const newProducts = await fetchYameProducts(100);
    saveProductsToDatabase(newProducts);
    res.json({ message: `Loaded ${newProducts.length} products from Yame`, newProductsCount: newProducts.length });
  } catch (error) { res.status(500).json({ message: 'Failed to load more products' }); }
};

// Export these for startup initialization in server.js
exports.saveProductsToDatabase = saveProductsToDatabase;
