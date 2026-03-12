const express              = require('express');
const router               = express.Router();
const ctrl                 = require('../../controllers/admin/Users.js');
const { xacThuc, quanTri } = require('../../middleware/auth');

router.use(xacThuc, quanTri);

router.get   ('/',                       ctrl.danhSach);
router.get   ('/:id',                    ctrl.chiTiet);
router.post  ('/',                       ctrl.tao);
router.put   ('/:id',                    ctrl.capNhat);
router.put   ('/:id/doi-mat-khau',       ctrl.doiMatKhau);
router.put   ('/:id/khoa',               ctrl.khoaTaiKhoan);
router.delete('/:id',                    ctrl.xoa);
router.get   ('/:id/lich-su-dang-nhap',  ctrl.lichSuDangNhap);

module.exports = router;