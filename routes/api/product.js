const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/products');

// ========== ROUTES API SẢN PHẨM ==========

// Route tĩnh (không tham số)
router.get('/noi-bat', ctrl.noiBat);
router.get('/moi', ctrl.moiNhat);

// Route động (có tham số slug)
router.get('/:slug/lien-quan', ctrl.lienQuan);
router.get('/:slug', ctrl.chiTiet);

// Route danh sách (pagination, filter)
router.get('/', ctrl.danhSach);

// Export router
module.exports = router;