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

// Admin routes
router.get('/stats',    protect, adminOnly, getOrderStats);
router.get('/all',      protect, adminOnly, getAllOrders);

// Customer routes
router.get('/my-orders', protect, getMyOrders);

router.post('/',
  protect,
  upload.array('files', 10),
  handleUploadError,
  createOrder
);

// Shared routes
router.get('/:id',              protect, getOrderById);
router.post('/:id/messages',    protect, addOrderMessage);
router.delete('/:id',           protect, deleteOrder);

// Admin only
router.put('/:id/status',  protect, adminOnly, updateOrderStatus);
router.put('/:id/quote',   protect, adminOnly, updateOrderQuote);

router.post('/:id/deliverables',
  protect,
  adminOnly,
  upload.array('files', 10),
  handleUploadError,
  uploadDeliverables
);

module.exports = router;