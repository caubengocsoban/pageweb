function isAdmin(req, res, next) {
  // Simple check based on headers for this project
  // In a production app, use proper session/JWT tokens
  const adminUser = req.headers['x-admin-user'];
  if (adminUser === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Quyền truy cập bị từ chối. Chỉ dành cho Admin.' });
  }
}

module.exports = { isAdmin };
