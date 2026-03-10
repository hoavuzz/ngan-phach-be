const express              = require('express');
const router               = express.Router();
const ctrl                 = require('../../controllers/admin/Dashboards');
const { xacThuc, quanTri } = require('../../middleware/auth');

router.use(xacThuc, quanTri);

router.get('/tong-quan',            ctrl.tongQuan);
router.get('/thong-ke-don-hang',    ctrl.thongKeDonHang);
router.get('/doanh-thu-theo-thang', ctrl.doanhThuTheoThang);
router.get('/top-san-pham',         ctrl.topSanPham);
router.get('/don-hang-moi',         ctrl.donHangMoi);
router.get('/ton-kho-thap',         ctrl.tonKhoThap);

module.exports = router;