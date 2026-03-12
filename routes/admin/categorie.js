const express              = require('express');
const router               = express.Router();
const ctrl                 = require('../../controllers/admin/categories.js');
const { xacThuc, quanTri } = require('../../middleware/auth');

router.use(xacThuc, quanTri);

// Danh mục nhạc cụ
router.get   ('/',    ctrl.danhSach);
router.post  ('/',    ctrl.tao);
router.put   ('/:id', ctrl.capNhat);
router.delete('/:id', ctrl.xoa);

// Danh mục tin tức
router.get ('tintuc/',    ctrl.danhSachTinTuc);
router.post('tintuc/',    ctrl.taoTinTuc);
router.put ('tintuc/:id', ctrl.capNhatTinTuc);

module.exports = router;