const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    // ─── SENDER INFO ──────────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters']
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email'
      ]
    },

    phone: {
      type: String,
      default: null,
      trim: true
    },

    company: {
      type: String,
      default: null,
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters']
    },

    // ─── MESSAGE ──────────────────────────────────────────────
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [150, 'Subject cannot exceed 150 characters']
    },

    message: {
      type: String,
      required: [true, 'Message is required'],
      maxlength: [3000, 'Message cannot exceed 3000 characters']
    },

    // ─── SERVICE INTEREST ─────────────────────────────────────
    serviceInterest: {
      type: String,
      enum: [
        'pcb-design',
        'schematic-design',
        'pcb-layout',
        'iot-development',
        'firmware-development',
        'circuit-simulation',
        'consultation',
        'general',
        'other'
      ],
      default: 'general'
    },

    // ─── STATUS ───────────────────────────────────────────────
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'closed'],
      default: 'new'
    },

    // ─── ADMIN REPLY ──────────────────────────────────────────
    adminReply: {
      message:   { type: String, default: null },
      repliedAt: { type: Date,   default: null },
      repliedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      }
    },

    // ─── LINKED USER ──────────────────────────────────────────
    // Contact form submit பண்ணவர் registered user ஆ இருந்தா
    linkedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    // ─── META ─────────────────────────────────────────────────
    ipAddress: {
      type: String,
      default: null
    },

    userAgent: {
      type: String,
      default: null
    },

    isSpam: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// ─────────────────────────────────────────────────────────────
// INDEXES
// ─────────────────────────────────────────────────────────────
contactSchema.index({ status: 1 });
contactSchema.index({ email: 1 });
contactSchema.index({ createdAt: -1 });
contactSchema.index({ isSpam: 1 });

const Contact = mongoose.model('Contact', contactSchema);

module.exports = Contact;