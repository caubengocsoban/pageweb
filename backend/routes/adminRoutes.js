const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/auth');

router.get('/user-carts', isAdmin, adminController.getAllUserCarts);
router.get('/users', isAdmin, adminController.getAllUsers);
router.get('/orders', isAdmin, adminController.getAllOrders);
router.get('/stats', isAdmin, adminController.getStats); // New stats route // Quay lại /orders

module.exports = router;
