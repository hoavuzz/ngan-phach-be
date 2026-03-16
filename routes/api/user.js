const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/users');
const auth = require('../../middleware/auth');

// ── AUTH ───────────────────────────────────
router.post('/register', ctrl.dangKy);
router.post('/login', ctrl.dangNhap);
router.post('/refresh-token', auth.refreshToken); // Thêm route này
router.post('/logout', ctrl.dangXuat);

// ── PROFILE ────────────────────────────────
router.get('/profile', auth.xacThuc, ctrl.layThongTin);
router.put('/profile', auth.xacThuc, ctrl.capNhatThongTin);
router.put('/password', auth.xacThuc, ctrl.doiMatKhau);

// ── ĐỊA CHỈ ────────────────────────────────
router.get('/dia-chi', auth.xacThuc, ctrl.layDiaChi);
router.post('/dia-chi', auth.xacThuc, ctrl.themDiaChi);
router.put('/dia-chi/:id', auth.xacThuc, ctrl.suaDiaChi);
router.put('/dia-chi/:id/mac-dinh', auth.xacThuc, ctrl.datMacDinh);
router.delete('/dia-chi/:id', auth.xacThuc, ctrl.xoaDiaChi);
router.get('/dia-chi/:id', auth.xacThuc, ctrl.layDiaChiTheoId);

// ── YÊU THÍCH ──────────────────────────────
router.get('/yeu-thich', auth.xacThuc, ctrl.layYeuThich);
router.post('/yeu-thich', auth.xacThuc, ctrl.themYeuThich);
router.delete('/yeu-thich/:bienTheId', auth.xacThuc, ctrl.xoaYeuThich);

// ── ĐƠN HÀNG ───────────────────────────────
router.get('/don-hang', auth.xacThuc, ctrl.lichSuDonHang);
router.get('/don-hang/:id', auth.xacThuc, ctrl.chiTietDonHang);
router.put('/don-hang/:id/huy', auth.xacThuc, ctrl.huyDonHang);

// ── ĐIỂM ───────────────────────────────────
router.get('/diem-tich-luy', auth.xacThuc, ctrl.xemDiemTichLuy);

module.exports = router;