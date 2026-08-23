// ─────────────────────────────────────────────────────────────
// Unique Order ID Generator
// Format: NCS-20240820-XXXX (NCS + Date + Random 4 chars)
// Example: NCS-20240820-A3K9
// ─────────────────────────────────────────────────────────────

const generateOrderId = () => {
  // Today's date → YYYYMMDD format
  const date = new Date();
  const year  = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day   = String(date.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  // Random 4 character alphanumeric string
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let randomPart = '';
  for (let i = 0; i < 4; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  // Final Order ID
  return `NCS-${dateStr}-${randomPart}`;
};

module.exports = generateOrderId;