const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { upload, migratePartsFromExcel } = require('../controllers/migrationController');

const router = express.Router();

router.post('/migration/parts/excel', requireAuth, upload.single('file'), migratePartsFromExcel);

module.exports = router;

