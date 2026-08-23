const express = require('express');
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  updateOrderQuote,
  addOrderMessage,
  uploadDeliverables,
  deleteOrder,
  getOrderStats
} = require('../controllers/orderController');

const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload, handleUploadError } = require('../middleware/uploadMiddleware');

// ── Admin only ─────────────────────────────────────────────
router.get('/stats',     protect, adminOnly, getOrderStats);
router.get('/all',       protect, adminOnly, getAllOrders);

// ── Customer ───────────────────────────────────────────────
router.get('/my-orders', protect, getMyOrders);

router.post('/', protect, (req, res, next) => {
  upload.array('files', 10)(req, res, (err) => {
    if (err) return handleUploadError(err, req, res, next);
    next();
  });
}, createOrder);

// ── Shared ─────────────────────────────────────────────────
router.get('/:id',           protect, getOrderById);
router.post('/:id/messages', protect, addOrderMessage);
router.delete('/:id',        protect, deleteOrder);

// ── Admin actions ──────────────────────────────────────────
router.put('/:id/status', protect, adminOnly, updateOrderStatus);
router.put('/:id/quote',  protect, adminOnly, updateOrderQuote);

router.post('/:id/deliverables', protect, adminOnly, (req, res, next) => {
  upload.array('files', 10)(req, res, (err) => {
    if (err) return handleUploadError(err, req, res, next);
    next();
  });
}, uploadDeliverables);

module.exports = router;