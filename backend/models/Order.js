const mongoose = require('mongoose');

// ─── SUB-SCHEMA: Uploaded Files ───────────────────────────────
const fileSchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  fileName:     { type: String, required: true },
  filePath:     { type: String, required: true },
  fileSize:     { type: Number, required: true },
  mimeType:     { type: String, required: true },
  uploadedAt:   { type: Date, default: Date.now }
}, { _id: false });

// ─── SUB-SCHEMA: Status History ───────────────────────────────
const statusHistorySchema = new mongoose.Schema({
  status:    { type: String, required: true },
  note:      { type: String, default: null },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

// ─── SUB-SCHEMA: Messages (Order-level chat) ──────────────────
const messageSchema = new mongoose.Schema({
  sender:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole:{ type: String, enum: ['customer', 'admin'], required: true },
  message:   { type: String, required: true, maxlength: 2000 },
  isRead:    { type: Boolean, default: false },
  sentAt:    { type: Date, default: Date.now }
}, { _id: true });

// ─── MAIN ORDER SCHEMA ────────────────────────────────────────
const orderSchema = new mongoose.Schema(
  {
    // ─── ORDER IDENTITY ───────────────────────────────────────
    orderId: {
      type: String,
      unique: true,
      required: true
    },

    // ─── CUSTOMER ─────────────────────────────────────────────
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required']
    },

    // ─── SERVICE TYPE ─────────────────────────────────────────
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
      enum: [
        'pcb-design',
        'schematic-design',
        'pcb-layout',
        'gerber-generation',
        'bom-preparation',
        'iot-development',
        'firmware-development',
        'circuit-simulation',
        'design-review',
        'consultation',
        'other'
      ]
    },

    // ─── PROJECT DETAILS ──────────────────────────────────────
    projectName: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters']
    },

    description: {
      type: String,
      required: [true, 'Project description is required'],
      maxlength: [3000, 'Description cannot exceed 3000 characters']
    },

    // PCB Specific Details
    pcbDetails: {
      layers:        { type: Number, default: null },        // 2, 4, 6 layers
      dimensions:    { type: String, default: null },        // e.g., "100mm x 80mm"
      quantity:      { type: Number, default: null },
      surfaceFinish: { type: String, default: null },        // HASL, ENIG, etc.
      copperWeight:  { type: String, default: null },        // 1oz, 2oz
      boardThickness:{ type: String, default: null },        // 1.6mm
      specialNotes:  { type: String, default: null }
    },

    // ─── PRIORITY & TIMELINE ──────────────────────────────────
    priority: {
      type: String,
      enum: ['normal', 'urgent', 'express'],
      default: 'normal'
    },

    deadline: {
      type: Date,
      default: null
    },

    estimatedDelivery: {
      type: Date,
      default: null
    },

    // ─── PRICING ──────────────────────────────────────────────
    quotedPrice: {
      type: Number,
      default: null,
      min: 0
    },

    finalPrice: {
      type: Number,
      default: null,
      min: 0
    },

    currency: {
      type: String,
      default: 'INR'
    },

    // ─── PAYMENT ──────────────────────────────────────────────
    paymentStatus: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'refunded'],
      default: 'pending'
    },

    paymentMethod: {
      type: String,
      default: null
    },

    // ─── ORDER STATUS ─────────────────────────────────────────
    status: {
      type: String,
      enum: [
        'pending',        // Just submitted
        'reviewing',      // Admin reviewing
        'quoted',         // Quote sent to customer
        'confirmed',      // Customer confirmed + payment
        'in-progress',    // Work started
        'review',         // Sent for customer review
        'revision',       // Customer requested changes
        'completed',      // Work done
        'delivered',      // Files delivered
        'cancelled'       // Cancelled
      ],
      default: 'pending'
    },

    statusHistory: [statusHistorySchema],

    // ─── FILES ────────────────────────────────────────────────
    attachments: [fileSchema],        // Customer uploaded files
    deliverables: [fileSchema],       // Admin delivered files

    // ─── MESSAGES ─────────────────────────────────────────────
    messages: [messageSchema],

    // ─── ADMIN NOTES (internal only) ──────────────────────────
    adminNotes: {
      type: String,
      default: null,
      select: false    // Customer-க்கு இது show ஆகாது
    },

    // ─── RATINGS ──────────────────────────────────────────────
    rating: {
      score:   { type: Number, min: 1, max: 5, default: null },
      review:  { type: String, default: null },
      ratedAt: { type: Date, default: null }
    },

    // ─── ASSIGNED ADMIN ───────────────────────────────────────
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// ─────────────────────────────────────────────────────────────
// INDEXES
// ─────────────────────────────────────────────────────────────
orderSchema.index({ orderId: 1 });
orderSchema.index({ customer: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ serviceType: 1 });

// ─────────────────────────────────────────────────────────────
// VIRTUAL: Unread message count
// ─────────────────────────────────────────────────────────────
orderSchema.virtual('unreadMessageCount').get(function () {
  if (!this.messages) return 0;
  return this.messages.filter(m => !m.isRead).length;
});

// ─────────────────────────────────────────────────────────────
// METHOD: Status update + history log
// ─────────────────────────────────────────────────────────────
orderSchema.methods.updateStatus = function (newStatus, note, updatedBy) {
  this.status = newStatus;
  this.statusHistory.push({
    status: newStatus,
    note: note || null,
    updatedBy: updatedBy || null,
    updatedAt: new Date()
  });
};

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;