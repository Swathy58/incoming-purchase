const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  listOrders,
  createOrder,
  getOrder,
  updateOrder,
  deleteOrder,
} = require('../controllers/ordersController');

const router = express.Router();

router.get('/orders', requireAuth, listOrders);
router.post('/orders', requireAuth, createOrder);
router.get('/orders/:id', requireAuth, getOrder);
router.put('/orders/:id', requireAuth, updateOrder);
router.delete('/orders/:id', requireAuth, deleteOrder);

module.exports = router;

