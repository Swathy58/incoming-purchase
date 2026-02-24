const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  listCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customersController');

const router = express.Router();

router.get('/customers', requireAuth, listCustomers);
router.post('/customers', requireAuth, createCustomer);
router.put('/customers/:id', requireAuth, updateCustomer);
router.delete('/customers/:id', requireAuth, deleteCustomer);

module.exports = router;

