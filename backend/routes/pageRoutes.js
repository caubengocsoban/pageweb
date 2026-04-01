const express = require('express');
const router = express.Router();
const pageController = require('../controllers/pageController');

router.get('/', pageController.getIndex);
router.get('/login.html', pageController.getLogin);
router.get('/cart.html', pageController.getCart);
router.get('/admin.html', pageController.getAdmin);
router.get('/database.html', pageController.getDatabase);
router.get('/product-detail.html', pageController.getProductDetail);

module.exports = router;
