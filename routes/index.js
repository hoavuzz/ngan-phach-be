const express = require('express');
const router  = express.Router();

router.get('/', (req, res) => {
  res.json({
    message: '🎵 Ngân Phách API đang chạy',
    version: '1.0.0',
    status:  'ok',
  });
});

module.exports = router;