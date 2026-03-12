const express = require('express');
const router  = express.Router();
const ctrl    = require('../../controllers/voucherController');

router.get ('/',          ctrl.danhSach);
router.post('/kiem-tra',  ctrl.kiemTra);

module.exports = router;