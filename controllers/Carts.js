const { GioHang, SanPhamBienThe, SanPham, MaGiamGia } = require('../models');
const { Op } = require('sequelize');

// ── GET /api/giohang ────────────────────────────────────────────
exports.layGioHang = async (req, res) => {
  try {

    const gio = await GioHang.findAll({

      where: { nguoiDungId: req.user.id },

      include: [

        {
          model: SanPhamBienThe,

          attributes: [
            'id',
            'tenBienThe',
            'maBienThe',
            'giaBan',
            'giaKhuyenMai',
            'tonKho',
            'trangThai'
          ],

          include: [
            {
              model: SanPham,
              attributes: ['id','tenSanPham','slug']
            }
          ]

        }

      ],

      order: [['ngayTao','DESC']]

    });

    let tongTien = 0;

    gio.forEach(item => {

      const bt = item.SanPhamBienThe;

      const gia = Number(
        bt?.giaKhuyenMai || bt?.giaBan || 0
      );

      tongTien += gia * item.soluong;

    });

    res.json({
      items: gio,
      tongTien,
      soLuong: gio.length
    });

  } catch (err) {

    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });

  }
};

// ── POST /api/giohang ───────────────────────────────────────────
exports.them = async (req, res) => {
  try {
    const { id_bienthe, soluong = 1 } = req.body;

    if (!id_bienthe) return res.status(400).json({ message: 'Vui lòng chọn sản phẩm' });
    if (soluong < 1) return res.status(400).json({ message: 'Số lượng phải lớn hơn 0' });

    const bt = await SanPhamBienThe.findByPk(id_bienthe);
    if (!bt)                           return res.status(404).json({ message: 'Sản phẩm không tồn tại' });
    if (bt.trangThai === 'an')         return res.status(400).json({ message: 'Sản phẩm không còn bán' });
    if (bt.trangThai === 'het_hang')   return res.status(400).json({ message: 'Sản phẩm đã hết hàng' });
    if (bt.tonKho < soluong)           return res.status(400).json({ message: `Chỉ còn ${bt.tonKho} sản phẩm trong kho` });

    const [item, created] = await GioHang.findOrCreate({
      where:    { nguoiDungId: req.user.id, id_bienthe },
      defaults: { soluong },
    });

    if (!created) {
      const soLuongMoi = item.soluong + soluong;
      if (soLuongMoi > bt.tonKho)
        return res.status(400).json({ message: `Chỉ còn ${bt.tonKho} sản phẩm trong kho` });
      await item.update({ soluong: soLuongMoi });
    }

    res.json({ message: 'Đã thêm vào giỏ hàng' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── PUT /api/giohang/:id ────────────────────────────────────────
exports.capNhat = async (req, res) => {
  try {
    const { soluong } = req.body;
    if (!soluong || soluong < 1)
      return res.status(400).json({ message: 'Số lượng phải lớn hơn 0' });

    const item = await GioHang.findOne({ where: { id: req.params.id, nguoiDungId: req.user.id } });
    if (!item) return res.status(404).json({ message: 'Không tìm thấy sản phẩm trong giỏ' });

    const bt = await SanPhamBienThe.findByPk(item.id_bienthe);
    if (soluong > bt.tonKho)
      return res.status(400).json({ message: `Chỉ còn ${bt.tonKho} sản phẩm trong kho` });

    await item.update({ soluong });
    res.json({ message: 'Đã cập nhật số lượng' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── DELETE /api/giohang/:id ─────────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    const dem = await GioHang.destroy({ where: { id: req.params.id, nguoiDungId: req.user.id } });
    if (!dem) return res.status(404).json({ message: 'Không tìm thấy sản phẩm trong giỏ' });
    res.json({ message: 'Đã xoá khỏi giỏ hàng' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── DELETE /api/giohang ─────────────────────────────────────────
exports.xoaTatCa = async (req, res) => {
  try {
    await GioHang.destroy({ where: { nguoiDungId: req.user.id } });
    res.json({ message: 'Đã xoá toàn bộ giỏ hàng' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── POST /api/giohang/ap-ma-giam-gia ───────────────────────────
// Xem trước tiền được giảm trước khi đặt hàng
exports.apMaGiamGia = async (req, res) => {
  try {
    const { maCode } = req.body;
    if (!maCode) return res.status(400).json({ message: 'Vui lòng nhập mã giảm giá' });

    // Tính tổng tiền giỏ hàng
    const gio = await GioHang.findAll({
      where: { nguoiDungId: req.user.id },
      include: [{ model: SanPhamBienThe, attributes: ['giaBan', 'giaKhuyenMai'] }],
    });

    let tongTienHang = 0;
    gio.forEach(item => {
      const gia = Number(item.sanpham_bienthe?.giaKhuyenMai || item.sanpham_bienthe?.giaBan || 0);
      tongTienHang += gia * item.soluong;
    });

    const now = new Date();
    const voucher = await MaGiamGia.findOne({
      where: {
        maCode:     maCode.toUpperCase().trim(),
        trangThai:  'hoat_dong',
        ngayBatDau: { [Op.lte]: now },
        ngayHetHan: { [Op.gte]: now },
      },
    });

    if (!voucher) return res.status(404).json({ message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' });
    if (tongTienHang < Number(voucher.donHangToiThieu))
      return res.status(400).json({ message: `Đơn hàng tối thiểu ${Number(voucher.donHangToiThieu).toLocaleString('vi-VN')}đ` });
    if (voucher.soLanDungToiDa !== null && voucher.daSuDung >= voucher.soLanDungToiDa)
      return res.status(400).json({ message: 'Mã đã hết lượt sử dụng' });

    let soTienGiam = 0;
    if (voucher.loaiGiam === 'phan_tram') {
      soTienGiam = (tongTienHang * Number(voucher.phanTramGiam)) / 100;
      if (voucher.giaTriGiamToiDa) soTienGiam = Math.min(soTienGiam, Number(voucher.giaTriGiamToiDa));
    } else {
      soTienGiam = Number(voucher.giaTriGiam);
    }
    soTienGiam = Math.min(soTienGiam, tongTienHang);

    res.json({
      hopLe: true,
      tongTienHang,
      soTienGiam,
      tongTienSauGiam: tongTienHang - soTienGiam,
      voucher: { id: voucher.id, maCode: voucher.maCode, moTa: voucher.moTa },
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};