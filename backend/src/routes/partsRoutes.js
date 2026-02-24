const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { listParts, getPart } = require('../controllers/partsController');

const router = express.Router();

router.get('/parts', requireAuth, listParts);
router.get('/parts/:id', requireAuth, getPart);

module.exports = router;

