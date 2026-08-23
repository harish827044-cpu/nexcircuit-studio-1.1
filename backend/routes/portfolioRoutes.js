const express = require('express');
const router = express.Router();

// TODO: User routes — Phase 4-ல் add பண்ணுவோம்
router.get('/', (req, res) => {
  res.json({ success: true, message: 'User routes working' });
});

module.exports = router;