const path = require('path');

const getPagePath = (pageName) => path.join(__dirname, '../../frontend/pages/', pageName);

exports.getIndex = (req, res) => res.sendFile(getPagePath('index.html'));
exports.getLogin = (req, res) => res.sendFile(getPagePath('login.html'));
exports.getCart = (req, res) => res.sendFile(getPagePath('cart.html'));
exports.getAdmin = (req, res) => res.sendFile(getPagePath('admin.html'));
exports.getDatabase = (req, res) => res.sendFile(getPagePath('database.html'));
exports.getProductDetail = (req, res) => res.sendFile(getPagePath('product-detail.html'));
