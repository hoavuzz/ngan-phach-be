const express = require('express');
const router = express.Router();

const ctrl = require('../../controllers/newsCategories');

// GET /api/danhmuc-tintuc
router.get('/', ctrl.danhSach);

module.exports = router;