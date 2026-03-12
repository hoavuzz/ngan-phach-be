const express              = require('express');
const router               = express.Router();
const ctrl                 = require('../../controllers/admin/Vouchers');
const { xacThuc, quanTri } = require('../../middleware/auth');

router.use(xacThuc, quanTri);

router.get   ('/',                    ctrl.danhSach);
router.post  ('/',                    ctrl.tao);
router.put   ('/:id',                 ctrl.capNhat);
router.put   ('/:id/doi-trang-thai',  ctrl.doiTrangThai);
router.delete('/:id',                 ctrl.xoa);

module.exports = router;