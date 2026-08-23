const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // ─── BASIC INFO ───────────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters']
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        'Please enter a valid email'
      ]
    },

    phone: {
      type: String,
      trim: true,
      match: [/^[0-9+\-\s()]{7,15}$/, 'Please enter a valid phone number'],
      default: null
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false
    },

    // ─── ROLE ─────────────────────────────────────────────────
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer'
    },

    // ─── PROFILE ──────────────────────────────────────────────
    avatar: {
      type: String,
      default: null
    },

    company: {
      type: String,
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
      default: null
    },

    address: {
      street:  { type: String, default: null },
      city:    { type: String, default: null },
      state:   { type: String, default: null },
      pincode: { type: String, default: null },
      country: { type: String, default: 'India' }
    },

    // ─── ACCOUNT STATUS ───────────────────────────────────────
    isActive: {
      type: Boolean,
      default: true
    },

    isEmailVerified: {
      type: Boolean,
      default: false
    },

    // ─── PASSWORD RESET ───────────────────────────────────────
    resetPasswordToken: {
      type: String,
      default: null,
      select: false
    },

    resetPasswordExpire: {
      type: Date,
      default: null,
      select: false
    },

    // ─── EMAIL VERIFICATION ───────────────────────────────────
    emailVerifyToken: {
      type: String,
      default: null,
      select: false
    },

    emailVerifyExpire: {
      type: Date,
      default: null,
      select: false
    },

    // ─── ACTIVITY ─────────────────────────────────────────────
    lastLogin: {
      type: Date,
      default: null
    },

    loginCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// ─────────────────────────────────────────────────────────────
// MIDDLEWARE: Save பண்றதுக்கு முன்னாடி password hash பண்ணு
// ─────────────────────────────────────────────────────────────
userSchema.pre('save', async function () {
  // Password change ஆகலன்னா skip பண்ணு
  if (!this.isModified('password')) return;

  // Salt generate பண்ணி hash பண்ணு
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// ─────────────────────────────────────────────────────────────
// METHOD: Password compare பண்ண (login-ல் use ஆகும்)
// ─────────────────────────────────────────────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ─────────────────────────────────────────────────────────────
// METHOD: Safe user object return பண்ண (password இல்லாம)
// ─────────────────────────────────────────────────────────────
userSchema.methods.toSafeObject = function () {
  const user = this.toObject();
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpire;
  delete user.emailVerifyToken;
  delete user.emailVerifyExpire;
  return user;
};

// ─────────────────────────────────────────────────────────────
// INDEX: Email-ஐ fast-ஆ search பண்ண
// ─────────────────────────────────────────────────────────────
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

const User = mongoose.model('User', userSchema);

module.exports = User;