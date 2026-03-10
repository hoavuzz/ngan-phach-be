const { SanPhamDanhGia, NguoiDung, DonHangChiTiet, SanPhamBienThe, SanPham } = require('../../models');

// ── GET /admin/danhgia ──────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const { trang = 1, gioiHan = 20, daDuyet } = req.query;
    const where = {};
    if (daDuyet !== undefined) where.daDuyet = daDuyet === 'true';

    const { count, rows } = await SanPhamDanhGia.findAndCountAll({
      where,
      include: [
        { model: NguoiDung, attributes: ['id', 'hoTen', 'email'] },
        {
          model: DonHangChiTiet,
          include: [{ model: SanPhamBienThe, include: [{ model: SanPham, attributes: ['id', 'tenSanPham'] }] }],
        },
      ],
      limit:  parseInt(gioiHan),
      offset: (parseInt(trang) - 1) * parseInt(gioiHan),
      order:  [['ngayTao', 'DESC']],
    });
    res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── PUT /admin/danhgia/:id/duyet ────────────────────────────────
exports.duyet = async (req, res) => {
  try {
    await SanPhamDanhGia.update({ daDuyet: true }, { where: { id: req.params.id } });
    res.json({ message: 'Đã duyệt đánh giá' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── DELETE /admin/danhgia/:id ───────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    await SanPhamDanhGia.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Đã xoá đánh giá' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};