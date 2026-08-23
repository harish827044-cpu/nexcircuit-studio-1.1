const nodemailer = require('nodemailer');

// ─────────────────────────────────────────────────────────────
// Email Transporter Create பண்ணு
// ─────────────────────────────────────────────────────────────
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false,       // TLS use பண்ணும் (port 587)
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// ─────────────────────────────────────────────────────────────
// Main sendEmail Function
// ─────────────────────────────────────────────────────────────
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.ADMIN_NAME}" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
      text: text || ''
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error(`❌ Email Error: ${error.message}`);
    return { success: false, error: error.message };
  }
};

// ─────────────────────────────────────────────────────────────
// Email Templates
// ─────────────────────────────────────────────────────────────

// Welcome Email — Register ஆனதும் send ஆகும்
const sendWelcomeEmail = async (user) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .header { text-align: center; padding: 30px 0; border-bottom: 2px solid #00d4ff; }
        .logo { font-size: 28px; font-weight: bold; color: #00d4ff; letter-spacing: 2px; }
        .content { padding: 40px 0; }
        .greeting { font-size: 22px; color: #ffffff; margin-bottom: 20px; }
        .message { font-size: 15px; color: #cccccc; line-height: 1.8; }
        .btn { display: inline-block; background: #00d4ff; color: #000000; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold; margin: 25px 0; }
        .footer { text-align: center; padding-top: 30px; border-top: 1px solid #333; color: #666; font-size: 13px; }
        .highlight { color: #00d4ff; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">⚡ NexCircuit Studio</div>
          <p style="color: #888; margin-top: 8px;">PCB Design & Electronics Services</p>
        </div>
        <div class="content">
          <div class="greeting">Welcome, <span class="highlight">${user.name}</span>! 👋</div>
          <div class="message">
            <p>Your account has been successfully created at <strong>NexCircuit Studio</strong>.</p>
            <p>You can now:</p>
            <ul style="color: #cccccc; line-height: 2;">
              <li>📋 Submit PCB design orders</li>
              <li>📁 Upload your design files</li>
              <li>📊 Track your order status</li>
              <li>💬 Communicate with our team</li>
            </ul>
            <p>Ready to start your first project?</p>
            <a href="${process.env.FRONTEND_URL}/pages/dashboard.html" class="btn">
              Go to Dashboard →
            </a>
          </div>
        </div>
        <div class="footer">
          <p>© 2024 NexCircuit Studio. All rights reserved.</p>
          <p>If you did not create this account, please ignore this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({
    to: user.email,
    subject: '⚡ Welcome to NexCircuit Studio!',
    html
  });
};

// Password Reset Email
const sendPasswordResetEmail = async (user, resetUrl) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .header { text-align: center; padding: 30px 0; border-bottom: 2px solid #ff6b35; }
        .logo { font-size: 28px; font-weight: bold; color: #00d4ff; letter-spacing: 2px; }
        .content { padding: 40px 0; }
        .message { font-size: 15px; color: #cccccc; line-height: 1.8; }
        .btn { display: inline-block; background: #ff6b35; color: #ffffff; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold; margin: 25px 0; }
        .warning { background: #1a1a1a; border-left: 4px solid #ff6b35; padding: 15px 20px; margin: 20px 0; border-radius: 4px; color: #cccccc; font-size: 14px; }
        .footer { text-align: center; padding-top: 30px; border-top: 1px solid #333; color: #666; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">⚡ NexCircuit Studio</div>
          <p style="color: #888; margin-top: 8px;">Password Reset Request</p>
        </div>
        <div class="content">
          <div class="message">
            <p>Hi <strong>${user.name}</strong>,</p>
            <p>We received a request to reset your password. Click the button below to reset it:</p>
            <a href="${resetUrl}" class="btn">🔐 Reset My Password</a>
            <div class="warning">
              ⚠️ This link will expire in <strong>10 minutes</strong>.<br>
              If you did not request a password reset, please ignore this email.
            </div>
            <p>For security, this link can only be used once.</p>
          </div>
        </div>
        <div class="footer">
          <p>© 2024 NexCircuit Studio. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({
    to: user.email,
    subject: '🔐 Password Reset - NexCircuit Studio',
    html
  });
};

// Order Status Update Email
const sendOrderStatusEmail = async (user, order) => {
  const statusColors = {
    'pending':     '#888888',
    'reviewing':   '#ffd700',
    'quoted':      '#00d4ff',
    'confirmed':   '#00ff88',
    'in-progress': '#ff6b35',
    'completed':   '#00ff88',
    'delivered':   '#00d4ff',
    'cancelled':   '#ff4444'
  };

  const color = statusColors[order.status] || '#00d4ff';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .header { text-align: center; padding: 30px 0; border-bottom: 2px solid #00d4ff; }
        .logo { font-size: 28px; font-weight: bold; color: #00d4ff; letter-spacing: 2px; }
        .content { padding: 40px 0; }
        .message { font-size: 15px; color: #cccccc; line-height: 1.8; }
        .order-box { background: #1a1a1a; border: 1px solid #333; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .status-badge { display: inline-block; background: ${color}22; color: ${color}; border: 1px solid ${color}; padding: 6px 16px; border-radius: 20px; font-weight: bold; font-size: 14px; }
        .btn { display: inline-block; background: #00d4ff; color: #000000; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold; margin: 25px 0; }
        .footer { text-align: center; padding-top: 30px; border-top: 1px solid #333; color: #666; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">⚡ NexCircuit Studio</div>
          <p style="color: #888; margin-top: 8px;">Order Status Update</p>
        </div>
        <div class="content">
          <div class="message">
            <p>Hi <strong>${user.name}</strong>,</p>
            <p>Your order status has been updated:</p>
            <div class="order-box">
              <p><strong>Order ID:</strong> ${order.orderId}</p>
              <p><strong>Project:</strong> ${order.projectName}</p>
              <p><strong>New Status:</strong> <span class="status-badge">${order.status.toUpperCase()}</span></p>
            </div>
            <a href="${process.env.FRONTEND_URL}/pages/order-detail.html?id=${order._id}" class="btn">
              View Order Details →
            </a>
          </div>
        </div>
        <div class="footer">
          <p>© 2024 NexCircuit Studio. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({
    to: user.email,
    subject: `📦 Order ${order.orderId} — Status Updated to ${order.status.toUpperCase()}`,
    html
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendOrderStatusEmail
};