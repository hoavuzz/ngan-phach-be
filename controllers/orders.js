const {
  DonHang, DonHangChiTiet, SanPhamBienThe,
  SanPham,
  DiaChiGiaoHang, MaGiamGia, NguoiDung,
  GioHang,
} = require('../models');
const { Op } = require('sequelize');

// ────────────────────────────────────────────────────────────────
// Helper: tính tiền giảm từ mã giảm giá
// ────────────────────────────────────────────────────────────────
const tinhTienGiam = (voucher, tongTienHang) => {
  if (!voucher) return 0;
  let soTienGiam = 0;
  if (voucher.loaiGiam === 'phan_tram') {
    soTienGiam = (tongTienHang * Number(voucher.phanTramGiam)) / 100;
    if (voucher.giaTriGiamToiDa) soTienGiam = Math.min(soTienGiam, Number(voucher.giaTriGiamToiDa));
  } else {
    soTienGiam = Number(voucher.giaTriGiam);
  }
  return Math.min(soTienGiam, tongTienHang);
};

// ── POST /orders ────────────────────────────────────────────────
exports.tao = async (req, res) => {
  try {
    const {
      diaChiId,
      maGiamGiaCode,
      phiVanChuyen = 30000,
      phuongThucThanhToan = 'cod',
      ghiChu,
      items,           // [{ bienTheId, soLuong }]
      xuatTuGioHang,   // true => xoá giỏ hàng sau khi đặt
    } = req.body;
    const nguoiDungId = req.user.id;

    if (!diaChiId)
      return res.status(400).json({ message: 'Vui lòng chọn địa chỉ giao hàng' });
    if (!items || items.length === 0)
      return res.status(400).json({ message: 'Giỏ hàng trống' });

    // Kiểm tra tồn kho, tính tiền
    let tongTienHang = 0;
    const chiTietList = [];

    for (const item of items) {
      const bt = await SanPhamBienThe.findByPk(item.bienTheId);
      if (!bt)
        return res.status(404).json({ message: `Không tìm thấy sản phẩm biến thể ID ${item.bienTheId}` });
      if (bt.trangThai === 'het_hang' || bt.tonKho < item.soLuong)
        return res.status(400).json({ message: `"${bt.tenBienThe}" không đủ tồn kho (còn ${bt.tonKho})` });

      const gia = Number(bt.giaKhuyenMai || bt.giaBan);
      const thanhTien = gia * item.soLuong;
      tongTienHang += thanhTien;

      chiTietList.push({
        bienTheId:          bt.id,
        soLuong:            item.soLuong,
        giaBanLucMua:       bt.giaBan,
        giaKhuyenMaiLucMua: bt.giaKhuyenMai,
        thanhTien,
      });
    }

    // Kiểm tra mã giảm giá
    let voucher     = null;
    let maGiamGiaId = null;
    let soTienGiam  = 0;

    if (maGiamGiaCode) {
      const now = new Date();
      voucher = await MaGiamGia.findOne({
        where: {
          maCode:     maGiamGiaCode.toUpperCase().trim(),
          trangThai:  'hoat_dong',
          ngayBatDau: { [Op.lte]: now },
          ngayHetHan: { [Op.gte]: now },
        },
      });
      if (!voucher)
        return res.status(400).json({ message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' });
      if (tongTienHang < Number(voucher.donHangToiThieu))
        return res.status(400).json({ message: `Đơn hàng tối thiểu ${Number(voucher.donHangToiThieu).toLocaleString('vi-VN')}đ` });
      if (voucher.soLanDungToiDa !== null && voucher.daSuDung >= voucher.soLanDungToiDa)
        return res.status(400).json({ message: 'Mã giảm giá đã hết lượt sử dụng' });

      soTienGiam  = tinhTienGiam(voucher, tongTienHang);
      maGiamGiaId = voucher.id;
    }

    const tongTien = tongTienHang - soTienGiam + Number(phiVanChuyen);

    // Tạo mã đơn hàng
    const now = new Date();
    const maDonHang = `DH${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${Date.now().toString().slice(-5)}`;

    // Tạo đơn hàng
    const donHang = await DonHang.create({
      maDonHang, nguoiDungId, diaChiId,
      maGiamGiaId:        maGiamGiaId || null,
      phiVanChuyen,
      tongTien,
      phuongThucThanhToan,
      ghiChu:             ghiChu || null,
      trangThai:          'cho_xac_nhan',
      trangThaiThanhToan: 'chua_thanh_toan',
    });

    // Tạo chi tiết + trừ tồn kho
    for (const ct of chiTietList) {
      await DonHangChiTiet.create({ donHangId: donHang.id, ...ct });
      await SanPhamBienThe.decrement('tonKho', { by: ct.soLuong, where: { id: ct.bienTheId } });
      await SanPhamBienThe.increment('luotBan' /* nếu có */, { by: 0 }); // placeholder
    }

    // Cập nhật số lần dùng mã giảm giá
    if (voucher) {
      await MaGiamGia.increment('daSuDung', { by: 1, where: { id: voucher.id } });
    }

    // Xoá giỏ hàng nếu cần
    if (xuatTuGioHang) {
      const bienTheIds = chiTietList.map(c => c.bienTheId);
      await GioHang.destroy({ where: { nguoiDungId, id_bienthe: { [Op.in]: bienTheIds } } });
    }

    res.status(201).json({
      message:    'Đặt hàng thành công',
      maDonHang,
      id:         donHang.id,
      tongTienHang,
      soTienGiam,
      phiVanChuyen,
      tongTien,
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /orders/lich-su ─────────────────────────────────────────
exports.lichSu = async (req, res) => {
  try {
    const { trang = 1, gioiHan = 10, trangThai } = req.query;
    const where = { nguoiDungId: req.user.id };
    if (trangThai) where.trangThai = trangThai;

    const { count, rows } = await DonHang.findAndCountAll({
      where,
      include: [{
        model: DonHangChiTiet,
        include: [{
          model: SanPhamBienThe,
          attributes: ['tenBienThe', 'maBienThe'],
          include: [{
            model: SanPham,
            attributes: ['tenSanPham', 'slug']
          }],
        }],
      }],
      limit:    parseInt(gioiHan),
      offset:   (parseInt(trang) - 1) * parseInt(gioiHan),
      order:    [['ngayDatHang', 'DESC']],
      distinct: true,
    });

    res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /orders/:maDonHang ──────────────────────────────────────
exports.chiTiet = async (req, res) => {
  try {

    const donHang = await DonHang.findOne({

      where: {
        maDonHang: req.params.maDonHang,
        nguoiDungId: req.user.id
      },

      include: [

        {
          model: DonHangChiTiet,
          include: [

            {
              model: SanPhamBienThe,

              include: [
                {
                  model: SanPham,
                  attributes: ['id','tenSanPham','slug']
                }
              ]

            }

          ]
        },

        {
          model: DiaChiGiaoHang
        },

        {
          model: MaGiamGia,
          attributes: ['maCode','loaiGiam','giaTriGiam','phanTramGiam'],
          required: false
        }

      ]

    });

    if (!donHang) {
      return res.status(404).json({
        message: 'Không tìm thấy đơn hàng'
      });
    }

    res.json(donHang);

  } catch (err) {

    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });

  }
};

// ── PUT /orders/:id/huy ─────────────────────────────────────────
exports.huy = async (req, res) => {
  try {
    const { lyDoHuy } = req.body;
    const donHang = await DonHang.findOne({ where: { id: req.params.id, nguoiDungId: req.user.id } });

    if (!donHang)
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    if (!['cho_xac_nhan', 'da_xac_nhan'].includes(donHang.trangThai))
      return res.status(400).json({ message: 'Chỉ có thể huỷ đơn hàng chưa được giao hoặc đóng gói' });

    await donHang.update({ trangThai: 'da_huy', lyDoHuy: lyDoHuy || 'Khách hàng huỷ' });

    // Hoàn lại tồn kho
    const chiTiet = await DonHangChiTiet.findAll({ where: { donHangId: donHang.id } });
    for (const ct of chiTiet) {
      await SanPhamBienThe.increment('tonKho', { by: ct.soLuong, where: { id: ct.bienTheId } });
    }

    res.json({ message: 'Huỷ đơn hàng thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── PUT /orders/:id/xac-nhan-nhan-hang ─────────────────────────
// Khách xác nhận đã nhận được hàng
exports.xacNhanNhanHang = async (req, res) => {
  try {
    const donHang = await DonHang.findOne({ where: { id: req.params.id, nguoiDungId: req.user.id } });

    if (!donHang) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    if (donHang.trangThai !== 'dang_giao')
      return res.status(400).json({ message: 'Đơn hàng chưa được giao' });

    await donHang.update({ trangThai: 'da_giao', trangThaiThanhToan: 'da_thanh_toan' });

    // Cộng điểm tích luỹ: 1 điểm / 10.000đ
    const diemCong = Math.floor(donHang.tongTien / 10000);
    if (diemCong > 0) {
      await NguoiDung.increment('diemTichLuy', { by: diemCong, where: { id: req.user.id } });
    }

    res.json({ message: 'Xác nhận nhận hàng thành công', diemCong });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};