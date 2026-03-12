const express = require('express');
const router  = express.Router();
const ctrl    = require('../../controllers/categories');

router.get('/tat-ca',  ctrl.tatCa);        // Dạng phẳng - dùng cho dropdown
router.get('/tintuc',  ctrl.danhMucTinTuc);// Danh mục tin tức
router.get('/:slug',   ctrl.chiTiet);
router.get('/',        ctrl.danhSach);     // Cây cha - con

module.exports = router;