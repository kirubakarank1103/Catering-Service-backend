// ============================================================
//  SAFFRON FEAST — ORDER ROUTES
//  routes/orderRoutes.js
// ============================================================

const express = require('express');
const router  = express.Router();
const { trackOrder, advanceStep } = require('../controllers/orderController');
const { protect, adminOnly }      = require('../middleware/authMiddleware');

router.get('/track/:ref',     trackOrder);
router.patch('/:id/step',     protect, adminOnly, advanceStep);

module.exports = router;