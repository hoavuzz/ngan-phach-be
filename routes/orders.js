const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orders');
const adminCtrl = require('../controllers/admin/Orders');
const { xacThuc, quanTri } = require('../middleware/auth');

// ── KHÁCH HÀNG ─────────────────
router.post('/', xacThuc, ctrl.tao);
router.get('/', xacThuc, ctrl.lichSu); // thêm dòng này
router.get('/lich-su', xacThuc, ctrl.lichSu);
router.get('/:maDonHang', xacThuc, ctrl.chiTiet);
router.put('/:id/huy', xacThuc, ctrl.huy);
router.put('/:id/xac-nhan-nhan-hang', xacThuc, ctrl.xacNhanNhanHang);

// ── ADMIN ─────────────────
router.get('/admin/tat-ca', xacThuc, quanTri, adminCtrl.danhSach);
router.get('/admin/:id', xacThuc, quanTri, adminCtrl.chiTiet);
router.put('/admin/:id/trang-thai', xacThuc, quanTri, adminCtrl.capNhatTrangThai);
router.put('/admin/:id/thanh-toan', xacThuc, quanTri, adminCtrl.capNhatThanhToan);

module.exports = router;