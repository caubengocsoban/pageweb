const db = require('../config/db');

exports.register = (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  if (!username || !email || !password || !confirmPassword) {
    return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Mật khẩu xác nhận không khớp' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự' });
  }

  db.run(`INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
    [username, email, password],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ message: 'Tên đăng nhập hoặc email đã tồn tại' });
        }
        return res.status(500).json({ message: 'Lỗi server' });
      }
      res.status(201).json({ message: 'Đăng ký thành công!' });
    });
};

exports.login = (req, res) => {
  const { username, password } = req.body;
  console.log(`Đang thử đăng nhập cho user: ${username}`);

  if (!username || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
  }

  db.get(`SELECT username, email FROM users WHERE username = ? AND password = ?`,
    [username, password],
    (err, user) => {
      if (err) {
        console.error('Lỗi truy vấn DB khi đăng nhập:', err.message);
        return res.status(500).json({ message: 'Lỗi server' });
      }
      if (user) {
        console.log(`Đăng nhập thành công: ${username}`);
        res.json({ message: 'Đăng nhập thành công', user: { username: user.username, email: user.email } });
      } else {
        console.log(`Đăng nhập thất bại: ${username} (Sai tài khoản hoặc mật khẩu)`);
        res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu' });
      }
    });
};
