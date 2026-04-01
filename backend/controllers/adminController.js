const db = require('../config/db');

exports.getAllUserCarts = (req, res) => {
  db.all(`SELECT c.username, c.product_id, c.quantity, p.name, p.price, p.image
          FROM cart c
          JOIN products p ON c.product_id = p.id
          ORDER BY c.username, c.product_id`, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    
    const groupedCarts = rows.reduce((acc, row) => {
      if (!acc[row.username]) acc[row.username] = [];
      acc[row.username].push({
        productId: row.product_id,
        quantity: row.quantity,
        productName: row.name,
        price: row.price,
        image: row.image
      });
      return acc;
    }, {});
    res.json(groupedCarts);
  });
};

exports.getAllUsers = (req, res) => {
  db.all(`SELECT id, username, email, created_at FROM users ORDER BY created_at DESC`, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    res.json(rows);
  });
};

exports.getAllOrders = (req, res) => {
  db.all(`SELECT * FROM orders ORDER BY created_at DESC`, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    res.json(rows);
  });
};

exports.getStats = (req, res) => {
  const stats = {
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0
  };

  db.get(`SELECT COUNT(*) as count FROM users`, (err, row) => {
    if (row) stats.totalUsers = row.count;
    
    db.get(`SELECT COUNT(*) as count FROM products`, (err, row) => {
      if (row) stats.totalProducts = row.count;
      
      db.get(`SELECT COUNT(*) as count, SUM(total_amount) as totalRevenue FROM orders`, (err, row) => {
        if (row) {
          stats.totalOrders = row.count;
          stats.totalRevenue = row.totalRevenue || 0;
        }
        res.json(stats);
      });
    });
  });
};
