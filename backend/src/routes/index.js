const express = require('express');
const authRoutes = require('./authRoutes');
const customersRoutes = require('./customersRoutes');
const partsRoutes = require('./partsRoutes');
const ordersRoutes = require('./ordersRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const migrationRoutes = require('./migrationRoutes');

const router = express.Router();

router.use(authRoutes);
router.use(customersRoutes);
router.use(partsRoutes);
router.use(ordersRoutes);
router.use(dashboardRoutes);
router.use(migrationRoutes);

module.exports = router;

