const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { isAdmin } = require('../middleware/auth');

router.get('/products', productController.getProducts);
router.get('/products/recommendations', productController.getRecommendations);
router.get('/products/:id', productController.getProductById);
router.post('/products', isAdmin, productController.createProduct);
router.put('/products/:id', isAdmin, productController.updateProduct);
router.delete('/products/:id', isAdmin, productController.deleteProduct);
router.get('/load-more-products', productController.loadMoreYame);

module.exports = router;
