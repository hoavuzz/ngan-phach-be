const { Banner } = require('../models');

// ── GET /api/banners ────────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const { vitri } = req.query; // trang_chu | san_pham | sidebar | footer
    const where = { trangThai: 'hien_thi' };
    if (vitri) where.vitri = vitri;
    const data = await Banner.findAll({ where, order: [['thuTuHienThi', 'ASC']] });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};