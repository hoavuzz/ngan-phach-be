const express = require('express');
const router  = express.Router();
const ctrl    = require('../../controllers/banners');

router.get('/', ctrl.danhSach); // ?vitri=trang_chu

module.exports = router;