const { SanPhamDanhGia, DonHangChiTiet, DonHang, NguoiDung } = require('../models');
const { fn, col, Op } = require('sequelize');

// ── GET /api/danhgia/:bienTheId ─────────────────────────────────
exports.layTheoBienThe = async (req, res) => {
  try {
    const { trang = 1, gioiHan = 10, soSao } = req.query;

    const chiTietIds = (await DonHangChiTiet.findAll({
      where: { bienTheId: req.params.bienTheId }, attributes: ['id'],
    })).map(c => c.id);

    if (!chiTietIds.length) return res.json({ total: 0, trungBinh: '0.0', data: [] });

    const where = { daDuyet: true, chitietdonhang_id: { [Op.in]: chiTietIds } };
    if (soSao) where.soSao = soSao;

    const { count, rows } = await SanPhamDanhGia.findAndCountAll({
      where,
      include: [{ model: NguoiDung, attributes: ['id', 'hoTen', 'anhDaiDien'] }],
      limit:  parseInt(gioiHan),
      offset: (parseInt(trang) - 1) * parseInt(gioiHan),
      order:  [['ngayTao', 'DESC']],
    });

    const avg = await SanPhamDanhGia.findOne({
      attributes: [
        [fn('AVG',   col('soSao')), 'trungBinh'],
        [fn('COUNT', col('id')),    'soLuong'],
      ],
      where: { daDuyet: true, chitietdonhang_id: { [Op.in]: chiTietIds } },
    });

    // Phân bổ số sao
    const phanBo = await SanPhamDanhGia.findAll({
      attributes: ['soSao', [fn('COUNT', col('id')), 'soLuong']],
      where:  { daDuyet: true, chitietdonhang_id: { [Op.in]: chiTietIds } },
      group:  ['soSao'],
      order:  [['soSao', 'DESC']],
    });

    res.json({
      total:    count,
      trang:    parseInt(trang),
      gioiHan:  parseInt(gioiHan),
      trungBinh: parseFloat(avg?.dataValues?.trungBinh || 0).toFixed(1),
      tongSoLuong: avg?.dataValues?.soLuong || 0,
      phanBo,
      data:     rows,
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── POST /api/danhgia ───────────────────────────────────────────
exports.them = async (req, res) => {
  try {
    const { chitietdonhang_id, soSao, nhanXet } = req.body;

    if (!chitietdonhang_id || !soSao)
      return res.status(400).json({ message: 'Vui lòng chọn sản phẩm và số sao' });
    if (soSao < 1 || soSao > 5)
      return res.status(400).json({ message: 'Số sao phải từ 1 đến 5' });

    // Phải đã mua và đã nhận hàng
    const chiTiet = await DonHangChiTiet.findOne({
      where: { id: chitietdonhang_id },
      include: [{ model: DonHang, where: { nguoiDungId: req.user.id, trangThai: 'da_giao' } }],
    });
    if (!chiTiet)
      return res.status(403).json({ message: 'Bạn chỉ có thể đánh giá sản phẩm đã mua và đã nhận hàng' });

    const daCoRoi = await SanPhamDanhGia.findOne({ where: { chitietdonhang_id, nguoiDungId: req.user.id } });
    if (daCoRoi) return res.status(400).json({ message: 'Bạn đã đánh giá sản phẩm này rồi' });

    const dg = await SanPhamDanhGia.create({
      nguoiDungId: req.user.id,
      chitietdonhang_id,
      soSao,
      nhanXet: nhanXet?.trim() || null,
      daDuyet: false,
    });

    res.status(201).json({ message: 'Đánh giá đang chờ duyệt', id: dg.id });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── PUT /api/danhgia/:id ────────────────────────────────────────
exports.sua = async (req, res) => {
  try {
    const { soSao, nhanXet } = req.body;
    if (soSao && (soSao < 1 || soSao > 5))
      return res.status(400).json({ message: 'Số sao phải từ 1 đến 5' });

    const dg = await SanPhamDanhGia.findOne({ where: { id: req.params.id, nguoiDungId: req.user.id } });
    if (!dg) return res.status(404).json({ message: 'Không tìm thấy đánh giá' });

    await dg.update({ soSao: soSao || dg.soSao, nhanXet: nhanXet?.trim() || dg.nhanXet, daDuyet: false });
    res.json({ message: 'Đã cập nhật, đang chờ duyệt' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── DELETE /api/danhgia/:id ─────────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    const dem = await SanPhamDanhGia.destroy({ where: { id: req.params.id, nguoiDungId: req.user.id } });
    if (!dem) return res.status(404).json({ message: 'Không tìm thấy đánh giá' });
    res.json({ message: 'Đã xoá đánh giá' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};