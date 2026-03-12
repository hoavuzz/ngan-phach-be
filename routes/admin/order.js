const express              = require('express');
const router               = express.Router();
const ctrl                 = require('../../controllers/admin/Orders');
const { xacThuc, quanTri } = require('../middleware/auth');

router.use(xacThuc, quanTri);

router.get('/',                    ctrl.danhSach);
router.get('/:id',                 ctrl.chiTiet);
router.put('/:id/trang-thai',      ctrl.capNhatTrangThai);
router.put('/:id/thanh-toan',      ctrl.capNhatThanhToan);

module.exports = router;