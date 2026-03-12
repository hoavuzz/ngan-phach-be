const { MaGiamGia } = require('../../models');
const { Op } = require('sequelize');

// ── GET /admin/vouchers ─────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const { trang = 1, gioiHan = 20, trangThai, tuKhoa } = req.query;
    const where = {};
    if (trangThai) where.trangThai = trangThai;
    if (tuKhoa)    where.maCode    = { [Op.like]: `%${tuKhoa.toUpperCase()}%` };

    const { count, rows } = await MaGiamGia.findAndCountAll({
      where,
      limit:  parseInt(gioiHan),
      offset: (parseInt(trang) - 1) * parseInt(gioiHan),
      order:  [['ngayTao', 'DESC']],
    });
    res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── POST /admin/vouchers ────────────────────────────────────────
exports.tao = async (req, res) => {
  try {
    const {
      maCode, loaiGiam, giaTriGiam, phanTramGiam, giaTriGiamToiDa,
      donHangToiThieu, ngayBatDau, ngayHetHan,
      soLanDungToiDa, trangThai, moTa,
    } = req.body;

    if (!maCode || !loaiGiam || !ngayBatDau || !ngayHetHan)
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });
    if (loaiGiam === 'co_dinh' && !giaTriGiam)
      return res.status(400).json({ message: 'Thiếu giá trị giảm' });
    if (loaiGiam === 'phan_tram' && !phanTramGiam)
      return res.status(400).json({ message: 'Thiếu phần trăm giảm' });

    const v = await MaGiamGia.create({
      maCode: maCode.toUpperCase().trim(),
      loaiGiam, giaTriGiam, phanTramGiam, giaTriGiamToiDa,
      donHangToiThieu: donHangToiThieu || 0,
      ngayBatDau, ngayHetHan,
      soLanDungToiDa: soLanDungToiDa || null,
      daSuDung: 0,
      trangThai: trangThai || 'hoat_dong',
      moTa,
    });
    res.status(201).json({ message: 'Tạo mã giảm giá thành công', id: v.id });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── PUT /admin/vouchers/:id ─────────────────────────────────────
exports.capNhat = async (req, res) => {
  try {
    if (req.body.maCode) req.body.maCode = req.body.maCode.toUpperCase().trim();
    await MaGiamGia.update(req.body, { where: { id: req.params.id } });
    res.json({ message: 'Cập nhật thành công' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── PUT /admin/vouchers/:id/doi-trang-thai ──────────────────────
exports.doiTrangThai = async (req, res) => {
  try {
    const { trangThai } = req.body; // hoat_dong | tam_dung | het_han
    await MaGiamGia.update({ trangThai }, { where: { id: req.params.id } });
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

// ── DELETE /admin/vouchers/:id ──────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    await MaGiamGia.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Đã xoá mã giảm giá' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};