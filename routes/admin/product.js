const express                        = require('express');
const router                         = express.Router();
const ctrl                           = require('../../controllers/admin/Products.js');
const { xacThuc, quanTriHoacNgheNhan } = require('../../middleware/auth');

router.use(xacThuc, quanTriHoacNgheNhan);

// Sản phẩm
router.get   ('/',    ctrl.danhSach);
router.get   ('/:id', ctrl.chiTiet);
router.post  ('/',    ctrl.tao);
router.put   ('/:id', ctrl.capNhat);
router.delete('/:id', ctrl.xoa);

// Biến thể
router.post('/:id/bien-the',                    ctrl.taoBienThe);
router.put ('/bien-the/:bienTheId',             ctrl.capNhatBienThe);

// Hình ảnh
router.post  ('/:id/hinh-anh',                  ctrl.themHinhAnh);
router.delete('/hinh-anh/:hinhAnhId',           ctrl.xoaHinhAnh);

module.exports = router;