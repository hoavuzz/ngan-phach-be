const { ThuongHieu, SanPham, SanPhamHinhAnh, SanPhamBienThe } = require('../models');

// ── GET /api/thuonghieu ─────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const data = await ThuongHieu.findAll({
      where: { trang_thai: 'hien_thi' },
      order: [['thu_tu_hien_thi', 'ASC']],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/thuonghieu/:slug ───────────────────────────────────
exports.chiTiet = async (req, res) => {
  try {
    const th = await ThuongHieu.findOne({ where: { slug: req.params.slug, trang_thai: 'hien_thi' } });
    if (!th) return res.status(404).json({ message: 'Không tìm thấy thương hiệu' });

    const { trang = 1, gioiHan = 12 } = req.query;
    const { count, rows } = await SanPham.findAndCountAll({
      where:    { thuong_hieu_id: th.id, trang_thai: 'hien_thi' },
      include:  [
        { model: SanPhamHinhAnh, where: { anhChinh: true }, required: false, limit: 1 },
        { model: SanPhamBienThe, where: { trangThai: 'hien_thi' }, required: false,
          attributes: ['giaBan', 'giaKhuyenMai', 'tonKho'] },
      ],
      limit:    parseInt(gioiHan),
      offset:   (parseInt(trang) - 1) * parseInt(gioiHan),
      order:    [['ngayTao', 'DESC']],
      distinct: true,
    });

    res.json({
      thuongHieu: th,
      sanPham: { total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows },
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};