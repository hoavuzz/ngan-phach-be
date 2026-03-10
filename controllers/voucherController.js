const { MaGiamGia } = require('../models');
const { Op } = require('sequelize');

// ── GET /api/vouchers ───────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const now = new Date();
    const data = await MaGiamGia.findAll({
      where: { trangThai: 'hoat_dong', ngayBatDau: { [Op.lte]: now }, ngayHetHan: { [Op.gte]: now } },
      attributes: ['id', 'maCode', 'loaiGiam', 'giaTriGiam', 'phanTramGiam',
                   'giaTriGiamToiDa', 'donHangToiThieu', 'ngayHetHan', 'moTa'],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── POST /api/vouchers/kiem-tra ─────────────────────────────────
exports.kiemTra = async (req, res) => {
  try {
    const { maCode, tongTienHang } = req.body;
    if (!maCode || !tongTienHang)
      return res.status(400).json({ message: 'Thiếu maCode hoặc tongTienHang' });

    const now     = new Date();
    const voucher = await MaGiamGia.findOne({
      where: {
        maCode:     maCode.toUpperCase().trim(),
        trangThai:  'hoat_dong',
        ngayBatDau: { [Op.lte]: now },
        ngayHetHan: { [Op.gte]: now },
      },
    });

    if (!voucher) return res.status(404).json({ message: 'Mã không hợp lệ hoặc hết hạn' });
    if (Number(tongTienHang) < Number(voucher.donHangToiThieu))
      return res.status(400).json({ message: `Đơn hàng tối thiểu ${Number(voucher.donHangToiThieu).toLocaleString('vi-VN')}đ` });
    if (voucher.soLanDungToiDa !== null && voucher.daSuDung >= voucher.soLanDungToiDa)
      return res.status(400).json({ message: 'Mã đã hết lượt sử dụng' });

    let soTienGiam = 0;
    if (voucher.loaiGiam === 'phan_tram') {
      soTienGiam = (Number(tongTienHang) * Number(voucher.phanTramGiam)) / 100;
      if (voucher.giaTriGiamToiDa) soTienGiam = Math.min(soTienGiam, Number(voucher.giaTriGiamToiDa));
    } else {
      soTienGiam = Number(voucher.giaTriGiam);
    }
    soTienGiam = Math.min(soTienGiam, Number(tongTienHang));

    res.json({
      hopLe: true,
      voucher: { id: voucher.id, maCode: voucher.maCode, loaiGiam: voucher.loaiGiam, moTa: voucher.moTa },
      soTienGiam,
      tongTienSauGiam: Number(tongTienHang) - soTienGiam,
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};