const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/checkout', orderController.checkout);
router.get('/orders', orderController.getUserOrders);
router.get('/orders/:id', orderController.getOrderDetails);

module.exports = router;
