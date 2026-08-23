const express = require('express');
const router = express.Router();

// TODO: Contact routes — Phase 5-ல் add பண்ணுவோம்
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Contact routes working' });
});

module.exports = router;