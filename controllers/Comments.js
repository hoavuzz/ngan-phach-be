const { SanPhamBinhLuan, NguoiDung, SanPham } = require('../models');

// ── GET /api/binhluan/:sanPhamId ────────────────────────────────
exports.layTheoSanPham = async (req, res) => {
  try {
    const { trang = 1, gioiHan = 10 } = req.query;

    const { count, rows } = await SanPhamBinhLuan.findAndCountAll({
      where:    { sanPhamId: req.params.sanPhamId, daDuyet: true, binhLuanChaId: null },
      include:  [
        { model: NguoiDung, attributes: ['id', 'hoTen', 'anhDaiDien'] },
        {
          model: SanPhamBinhLuan, as: 'binhLuanCon',
          where: { daDuyet: true }, required: false,
          include: [{ model: NguoiDung, attributes: ['id', 'hoTen', 'anhDaiDien'] }],
        },
      ],
      limit:    parseInt(gioiHan),
      offset:   (parseInt(trang) - 1) * parseInt(gioiHan),
      order:    [['ngayTao', 'DESC']],
      distinct: true,
    });

    res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── POST /api/binhluan ──────────────────────────────────────────
exports.them = async (req, res) => {
  try {
    const { sanPhamId, noiDung, binhLuanChaId } = req.body;
    if (!sanPhamId || !noiDung)
      return res.status(400).json({ message: 'Vui lòng nhập nội dung bình luận' });

    const sp = await SanPham.findByPk(sanPhamId);
    if (!sp) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });

    if (binhLuanChaId) {
      const cha = await SanPhamBinhLuan.findByPk(binhLuanChaId);
      if (!cha) return res.status(404).json({ message: 'Bình luận cha không tồn tại' });
    }

    const bl = await SanPhamBinhLuan.create({
      sanPhamId,
      nguoiDungId:   req.user.id,
      noiDung:       noiDung.trim(),
      binhLuanChaId: binhLuanChaId || null,
      daDuyet:       false,
    });

    res.status(201).json({ message: 'Bình luận đang chờ duyệt', id: bl.id });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── PUT /api/binhluan/:id ───────────────────────────────────────
exports.sua = async (req, res) => {
  try {
    const { noiDung } = req.body;
    if (!noiDung) return res.status(400).json({ message: 'Vui lòng nhập nội dung' });

    const bl = await SanPhamBinhLuan.findOne({ where: { id: req.params.id, nguoiDungId: req.user.id } });
    if (!bl) return res.status(404).json({ message: 'Không tìm thấy bình luận' });

    await bl.update({ noiDung: noiDung.trim(), daDuyet: false });
    res.json({ message: 'Đã cập nhật, đang chờ duyệt' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── DELETE /api/binhluan/:id ────────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    const dem = await SanPhamBinhLuan.destroy({ where: { id: req.params.id, nguoiDungId: req.user.id } });
    if (!dem) return res.status(404).json({ message: 'Không tìm thấy bình luận' });
    res.json({ message: 'Đã xoá bình luận' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};