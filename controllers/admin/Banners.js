const { Banner } = require('../../models');

// ── GET /admin/banners ──────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const data = await Banner.findAll({ order: [['thuTuHienThi', 'ASC']] });
    res.json(data);
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── POST /admin/banners ─────────────────────────────────────────
exports.tao = async (req, res) => {
  try {
    const { url, vitri, thuTuHienThi, trangThai } = req.body;
    if (!url || !vitri) return res.status(400).json({ message: 'Thiếu url hoặc vị trí' });
    const b = await Banner.create({ url, vitri, thuTuHienThi: thuTuHienThi || 0, trangThai: trangThai || 'hien_thi' });
    res.status(201).json({ message: 'Tạo banner thành công', id: b.id });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── PUT /admin/banners/:id ──────────────────────────────────────
exports.capNhat = async (req, res) => {
  try {
    const { url, vitri, thuTuHienThi, trangThai } = req.body;
    await Banner.update({ url, vitri, thuTuHienThi, trangThai }, { where: { id: req.params.id } });
    res.json({ message: 'Cập nhật thành công' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── DELETE /admin/banners/:id ───────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    await Banner.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Đã xoá banner' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};