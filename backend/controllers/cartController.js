const db = require('../config/db');

// Helper function
function getUserCartFromDB(username, callback) {
  db.all(`SELECT c.product_id, c.quantity, p.id, p.name, p.price, p.image
          FROM cart c
          JOIN products p ON c.product_id = p.id
          WHERE c.username = ?`, [username], callback);
}

exports.getCart = (req, res) => {
  const { username } = req.query;
  if (!username) return res.status(400).json({ message: 'Cần cung cấp username' });

  getUserCartFromDB(username, (err, cartItems) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    const cartWithDetails = cartItems.map(item => ({
      productId: item.product_id,
      quantity: item.quantity,
      product: { id: item.id, name: item.name, price: item.price, image: item.image }
    }));
    res.json(cartWithDetails);
  });
};

exports.addToCart = (req, res) => {
  const { username, productId } = req.body;
  if (!username || !productId) return res.status(400).json({ message: 'Cần cung cấp username và productId' });

  db.get(`SELECT id FROM products WHERE id = ?`, [productId], (err, product) => {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    if (!product) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });

    db.run(`INSERT INTO cart (username, product_id, quantity)
            VALUES (?, ?, 1)
            ON CONFLICT(username, product_id) DO UPDATE SET
            quantity = quantity + 1`,
      [username, productId],
      function(err) {
        if (err) return res.status(500).json({ message: 'Lỗi server' });
        res.json({ message: 'Đã thêm vào giỏ hàng' });
      });
  });
};

exports.updateCart = (req, res) => {
  const { username } = req.query;
  const productId = parseInt(req.params.productId);
  const { quantity } = req.body;

  if (!username) return res.status(400).json({ message: 'Cần cung cấp username' });

  if (quantity <= 0) {
    db.run(`DELETE FROM cart WHERE username = ? AND product_id = ?`, [username, productId], function(err) {
      if (err) return res.status(500).json({ message: 'Lỗi server' });
      res.json({ message: 'Đã xóa khỏi giỏ hàng' });
    });
  } else {
    db.run(`UPDATE cart SET quantity = ? WHERE username = ? AND product_id = ?`, [quantity, username, productId], function(err) {
      if (err) return res.status(500).json({ message: 'Lỗi server' });
      if (this.changes === 0) return res.status(404).json({ message: 'Sản phẩm không có trong giỏ hàng' });
      res.json({ message: 'Cập nhật thành công' });
    });
  }
};

exports.removeFromCart = (req, res) => {
  const { username } = req.query;
  const productId = parseInt(req.params.productId);
  if (!username) return res.status(400).json({ message: 'Cần cung cấp username' });

  db.run(`DELETE FROM cart WHERE username = ? AND product_id = ?`, [username, productId], function(err) {
    if (err) return res.status(500).json({ message: 'Lỗi server' });
    res.json({ message: 'Đã xóa khỏi giỏ hàng' });
  });
};
