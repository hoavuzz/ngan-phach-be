const express = require('express');
const router = express.Router();

const ctrl = require('../../controllers/banners');

// GET /api/banners
router.get('/', ctrl.danhSach);

module.exports = router;