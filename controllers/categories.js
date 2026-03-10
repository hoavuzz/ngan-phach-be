const { DanhMucNhacCu, DanhMucTinTuc } = require('../models');

// ── GET /api/categories  (cây cha-con) ─────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const data = await DanhMucNhacCu.findAll({
      where: { trang_thai: 'hien_thi', danhMucChaId: null },
      include: [{ model: DanhMucNhacCu, as: 'danhMucCon', where: { trang_thai: 'hien_thi' }, required: false }],
      order: [['thuTuHienThi', 'ASC']],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/categories/tat-ca  (dạng phẳng - dùng cho dropdown) ──
exports.tatCa = async (req, res) => {
  try {
    const data = await DanhMucNhacCu.findAll({
      where: { trang_thai: 'hien_thi' },
      order: [['thuTuHienThi', 'ASC']],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/categories/:slug ───────────────────────────────────
exports.chiTiet = async (req, res) => {
  try {
    const dm = await DanhMucNhacCu.findOne({
      where: { slug: req.params.slug, trang_thai: 'hien_thi' },
      include: [{ model: DanhMucNhacCu, as: 'danhMucCon', where: { trang_thai: 'hien_thi' }, required: false }],
    });
    if (!dm) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    res.json(dm);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/categories/tintuc ─────────────────────────────────
exports.danhMucTinTuc = async (req, res) => {
  try {
    const data = await DanhMucTinTuc.findAll({ where: { trang_thai: 'hien_thi' } });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};