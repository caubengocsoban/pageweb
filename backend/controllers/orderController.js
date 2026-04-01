const db = require('../config/db');

exports.checkout = (req, res) => {
  const { username, fullName, address, phone, totalAmount, cartItems } = req.body;

  if (!username || !fullName || !address || !phone || !totalAmount || !cartItems || cartItems.length === 0) {
    return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin đơn hàng' });
  }

  // Bắt đầu một transaction (trong SQLite có thể dùng db.serialize)
  db.serialize(() => {
    // 1. Tạo đơn hàng mới
    db.run(`INSERT INTO orders (username, total_amount, full_name, address, phone) VALUES (?, ?, ?, ?, ?)`,
      [username, totalAmount, fullName, address, phone],
      function(err) {
        if (err) {
          return res.status(500).json({ message: 'Lỗi khi tạo đơn hàng' });
        }
        
        const orderId = this.lastID;
        
        // 2. Thêm từng sản phẩm vào bảng order_items
        const stmt = db.prepare(`INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`);
        cartItems.forEach(item => {
          stmt.run([orderId, item.productId, item.quantity, item.product.price]);
        });
        stmt.finalize();

        // 3. Xóa giỏ hàng của người dùng sau khi đã thanh toán
        db.run(`DELETE FROM cart WHERE username = ?`, [username], (err) => {
          if (err) {
            console.error('Error clearing cart:', err);
          }
          res.status(201).json({ message: 'Thanh toán thành công!', orderId: orderId });
        });
      }
    );
  });
};

exports.getUserOrders = (req, res) => {
  const { username } = req.query;
  if (!username) return res.status(400).json({ message: 'Cần username' });

  db.all(`SELECT * FROM orders WHERE username = ? ORDER BY created_at DESC`, [username], (err, orders) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    res.json(orders);
  });
};

exports.getOrderDetails = (req, res) => {
  const orderId = req.params.id;
  db.all(`SELECT oi.*, p.name, p.image 
          FROM order_items oi 
          JOIN products p ON oi.product_id = p.id 
          WHERE oi.order_id = ?`, [orderId], (err, items) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    res.json(items);
  });
};
