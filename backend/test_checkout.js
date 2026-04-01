const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, './shop.db');
const db = new sqlite3.Database(dbPath);

console.log('--- TEST THANH TOÁN ---');

db.serialize(() => {
  // Tạo bảng nếu chưa có
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    total_amount INTEGER NOT NULL,
    full_name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (username) REFERENCES users (username)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products (id)
  )`);

  // 1. Kiểm tra sản phẩm đầu tiên
  db.get('SELECT id, name, price FROM products LIMIT 1', (err, product) => {
    if (err || !product) {
      console.log('Lỗi: Không tìm thấy sản phẩm nào trong DB.');
      process.exit(1);
    }
    
    console.log(`Sản phẩm tìm thấy: ${product.name} - Giá: ${product.price}`);

    const orderData = {
      username: 'admin',
      fullName: 'Nguyen Van A',
      address: '123 Duong ABC, Quan 1, TP.HCM',
      phone: '0901234567',
      totalAmount: product.price,
      cartItems: [
        { productId: product.id, quantity: 1, product: { price: product.price } }
      ]
    };

    console.log('Đang gửi yêu cầu thanh toán...');
    
    db.run(`INSERT INTO orders (username, total_amount, full_name, address, phone) VALUES (?, ?, ?, ?, ?)`,
      [orderData.username, orderData.totalAmount, orderData.fullName, orderData.address, orderData.phone],
      function(err) {
        if (err) return console.error('Lỗi insert orders:', err.message);
        
        const orderId = this.lastID;
        console.log(`Đã tạo đơn hàng ID: ${orderId}`);

        const stmt = db.prepare(`INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`);
        orderData.cartItems.forEach(item => {
          stmt.run([orderId, item.productId, item.quantity, item.product.price]);
        });
        stmt.finalize();

        console.log('Đã lưu chi tiết sản phẩm vào đơn hàng.');

        // Kiểm tra kết quả
        db.get('SELECT * FROM orders WHERE id = ?', [orderId], (err, order) => {
          console.log('\n--- KẾT QUẢ ĐƠN HÀNG TRONG DB ---');
          console.log(order);
          db.all('SELECT * FROM order_items WHERE order_id = ?', [orderId], (err, items) => {
            console.log('--- CHI TIẾT SẢN PHẨM TRONG ĐƠN ---');
            console.log(items);
            db.close();
          });
        });
      }
    );
  });
});
