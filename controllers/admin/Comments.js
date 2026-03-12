const { SanPhamBinhLuan, NguoiDung, SanPham } = require('../../models');
const { Op } = require('sequelize');

// ── GET /admin/binhluan ─────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const { trang = 1, gioiHan = 20, daDuyet } = req.query;
    const where = {};
    if (daDuyet !== undefined) where.daDuyet = daDuyet === 'true';

    const { count, rows } = await SanPhamBinhLuan.findAndCountAll({
      where,
      include: [
        { model: NguoiDung, attributes: ['id', 'hoTen', 'email'] },
        { model: SanPham,   attributes: ['id', 'tenSanPham', 'slug'] },
      ],
      limit:  parseInt(gioiHan),
      offset: (parseInt(trang) - 1) * parseInt(gioiHan),
      order:  [['ngayTao', 'DESC']],
    });
    res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── PUT /admin/binhluan/:id/duyet ───────────────────────────────
exports.duyet = async (req, res) => {
  try {
    await SanPhamBinhLuan.update({ daDuyet: true }, { where: { id: req.params.id } });
    res.json({ message: 'Đã duyệt bình luận' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── DELETE /admin/binhluan/:id ──────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    await SanPhamBinhLuan.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Đã xoá bình luận' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};