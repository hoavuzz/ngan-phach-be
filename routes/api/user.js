const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/users');
const { xacThuc } = require('../../middleware/auth.js');

// ── DANH SÁCH USER ─────────────────────────
router.get('/', ctrl.danhSach);

// ── AUTH ───────────────────────────────────
router.post('/register', ctrl.dangKy);
router.post('/login', ctrl.dangNhap);
router.post('/refresh-token', ctrl.refreshToken);
router.post('/logout', ctrl.dangXuat);

// ── PROFILE ────────────────────────────────
router.get('/profile', xacThuc, ctrl.layThongTin);
router.put('/profile', xacThuc, ctrl.capNhatThongTin);
router.put('/password', xacThuc, ctrl.doiMatKhau);

// ── ĐỊA CHỈ ────────────────────────────────
router.get('/dia-chi', xacThuc, ctrl.layDiaChi);
router.post('/dia-chi', xacThuc, ctrl.themDiaChi);
router.put('/dia-chi/:id', xacThuc, ctrl.suaDiaChi);
router.put('/dia-chi/:id/mac-dinh', xacThuc, ctrl.datMacDinh);
router.delete('/dia-chi/:id', xacThuc, ctrl.xoaDiaChi);

// ── YÊU THÍCH ──────────────────────────────
router.get('/yeu-thich', xacThuc, ctrl.layYeuThich);
router.post('/yeu-thich', xacThuc, ctrl.themYeuThich);
router.delete('/yeu-thich/:bienTheId', xacThuc, ctrl.xoaYeuThich);

// ── ĐƠN HÀNG ───────────────────────────────
router.get('/don-hang', xacThuc, ctrl.lichSuDonHang);

// ── ĐIỂM ───────────────────────────────────
router.get('/diem-tich-luy', xacThuc, ctrl.xemDiemTichLuy);

module.exports = router;