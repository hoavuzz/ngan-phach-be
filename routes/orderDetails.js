const express              = require('express');
const router               = express.Router();
const { DonHangChiTiet, SanPhamBienThe, SanPham, SanPhamHinhAnh } = require('../models');
const { xacThuc, quanTri } = require('../middleware/auth');

// GET /orderDetails/:donHangId - lấy chi tiết sản phẩm trong đơn hàng
router.get('/:donHangId', xacThuc, async (req, res) => {
  try {
    const chiTiet = await DonHangChiTiet.findAll({
      where: { donHangId: req.params.donHangId },
      include: [{
        model: SanPhamBienThe,
        attributes: ['id', 'tenBienThe', 'maBienThe', 'giaBan', 'giaKhuyenMai'],
        include: [{
          model:      SanPham,
          attributes: ['id', 'tenSanPham', 'slug'],
          include:    [{ model: SanPhamHinhAnh, where: { anhChinh: true }, required: false, limit: 1 }],
        }],
      }],
    });
    res.json(chiTiet);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

module.exports = router;