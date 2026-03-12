const { DanhMucNhacCu, DanhMucTinTuc } = require('../../models');

// ── GET /admin/categories ───────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const data = await DanhMucNhacCu.findAll({
      include: [{ model: DanhMucNhacCu, as: 'danhMucCon', required: false }],
      order: [['thuTuHienThi', 'ASC']],
    });
    res.json(data);
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── POST /admin/categories ──────────────────────────────────────
exports.tao = async (req, res) => {
  try {
    const { tenDanhMuc, slug, moTa, danhMucChaId, thuTuHienThi } = req.body;
    if (!tenDanhMuc || !slug) return res.status(400).json({ message: 'Thiếu tên hoặc slug' });

    const dm = await DanhMucNhacCu.create({ tenDanhMuc, slug, moTa, danhMucChaId: danhMucChaId || null, thuTuHienThi: thuTuHienThi || 0 });
    res.status(201).json({ message: 'Tạo thành công', id: dm.id });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── PUT /admin/categories/:id ───────────────────────────────────
exports.capNhat = async (req, res) => {
  try {
    const { tenDanhMuc, slug, moTa, danhMucChaId, thuTuHienThi, trang_thai } = req.body;
    await DanhMucNhacCu.update({ tenDanhMuc, slug, moTa, danhMucChaId, thuTuHienThi, trang_thai }, { where: { id: req.params.id } });
    res.json({ message: 'Cập nhật thành công' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── DELETE /admin/categories/:id ───────────────────────────────
exports.xoa = async (req, res) => {
  try {
    await DanhMucNhacCu.update({ trang_thai: 'an' }, { where: { id: req.params.id } });
    res.json({ message: 'Đã ẩn danh mục' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── GET /admin/categories/tintuc ───────────────────────────────
exports.danhSachTinTuc = async (req, res) => {
  try {
    res.json(await DanhMucTinTuc.findAll());
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

exports.taoTinTuc = async (req, res) => {
  try {
    const dm = await DanhMucTinTuc.create(req.body);
    res.status(201).json({ message: 'Tạo thành công', id: dm.id });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

exports.capNhatTinTuc = async (req, res) => {
  try {
    await DanhMucTinTuc.update(req.body, { where: { id: req.params.id } });
    res.json({ message: 'Cập nhật thành công' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};