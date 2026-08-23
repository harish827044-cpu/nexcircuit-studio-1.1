const jwt = require('jsonwebtoken');

// ─────────────────────────────────────────────────────────────
// JWT Token generate பண்ணி Cookie-ல் set பண்ணும்
// ─────────────────────────────────────────────────────────────
const generateToken = (res, userId, role) => {

  // Token create பண்ணு
  const token = jwt.sign(
    { id: userId, role: role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );

  // Cookie options
  const cookieOptions = {
    httpOnly: true,    // JavaScript-ல் access ஆகாது (XSS protection)
    secure: process.env.NODE_ENV === 'production',  // HTTPS only in production
    sameSite: 'strict',
    maxAge: parseInt(process.env.JWT_COOKIE_EXPIRE || 30) * 24 * 60 * 60 * 1000
  };

  // Cookie-ல் set பண்ணு
  res.cookie('nexcircuit_token', token, cookieOptions);

  return token;
};

module.exports = generateToken;