const { DonHang, NguoiDung, SanPham, DonHangChiTiet, SanPhamBienThe } = require('../../models');
const { Op, fn, col, literal } = require('sequelize');

// ── GET /api/dashboard/tong-quan ────────────────────────────────
exports.tongQuan = async (req, res) => {
  try {
    const homNay   = new Date();
    const dauThang = new Date(homNay.getFullYear(), homNay.getMonth(), 1);

    const [
      tongDonHang,
      donHangHomNay,
      tongNguoiDung,
      nguoiDungMoi,
      tongSanPham,
      doanhThuThang,
      donChoDuyet,
      donDangGiao,
    ] = await Promise.all([
      DonHang.count(),
      DonHang.count({
        where: {
          ngayDatHang: { [Op.gte]: new Date(homNay.toDateString()) },
        },
      }),
      NguoiDung.count({ where: { vaiTro: 'khach_hang' } }),
      NguoiDung.count({
        where: {
          vaiTro:  'khach_hang',
          ngayTao: { [Op.gte]: dauThang },
        },
      }),
      SanPham.count({ where: { trang_thai: 'hien_thi' } }),
      DonHang.sum('tongTien', {
        where: {
          trangThai:   'da_giao',
          ngayDatHang: { [Op.gte]: dauThang },
        },
      }),
      DonHang.count({ where: { trangThai: 'cho_xac_nhan' } }),
      DonHang.count({ where: { trangThai: 'dang_giao' } }),
    ]);

    res.json({
      tongDonHang,
      donHangHomNay,
      tongNguoiDung,
      nguoiDungMoi,
      tongSanPham,
      doanhThuThang: doanhThuThang || 0,
      donChoDuyet,
      donDangGiao,
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/dashboard/thong-ke-don-hang ────────────────────────
exports.thongKeDonHang = async (req, res) => {
  try {
    const thongKe = await DonHang.findAll({
      attributes: [
        'trangThai',
        [fn('COUNT', col('id')), 'soLuong'],
      ],
      group: ['trangThai'],
    });
    res.json(thongKe);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/dashboard/doanh-thu-theo-thang ─────────────────────
exports.doanhThuTheoThang = async (req, res) => {
  try {
    const { nam = new Date().getFullYear() } = req.query;

    const data = await DonHang.findAll({
      attributes: [
        [fn('MONTH', col('ngayDatHang')), 'thang'],
        [fn('SUM', col('tongTien')),      'doanhThu'],
        [fn('COUNT', col('id')),          'soDon'],
      ],
      where: {
        trangThai:   'da_giao',
        ngayDatHang: {
          [Op.between]: [
            new Date(`${nam}-01-01`),
            new Date(`${nam}-12-31`),
          ],
        },
      },
      group: [fn('MONTH', col('ngayDatHang'))],
      order: [[fn('MONTH', col('ngayDatHang')), 'ASC']],
    });

    // Đảm bảo trả về đủ 12 tháng kể cả tháng không có doanh thu
    const result = Array.from({ length: 12 }, (_, i) => {
      const found = data.find(d => d.dataValues.thang === i + 1);
      return {
        thang:    i + 1,
        doanhThu: found ? Number(found.dataValues.doanhThu) : 0,
        soDon:    found ? Number(found.dataValues.soDon)    : 0,
      };
    });

    res.json({ nam: parseInt(nam), data: result });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/dashboard/top-san-pham ─────────────────────────────
exports.topSanPham = async (req, res) => {
  try {
    const { gioiHan = 10 } = req.query;

    const data = await DonHangChiTiet.findAll({
      attributes: [
        'bienTheId',
        [fn('SUM', col('soLuong')),   'tongBan'],
        [fn('SUM', col('thanhTien')), 'tongDoanhThu'],
      ],
      include: [{
        model: SanPhamBienThe,
        attributes: ['tenBienThe', 'maBienThe'],
        include: [{
          model:      SanPham,
          attributes: ['id', 'tenSanPham', 'slug'],
        }],
      }],
      group:    ['bienTheId', 'sanpham_bienthe.id', 'sanpham_bienthe->sanpham.id'],
      order:    [[fn('SUM', col('soLuong')), 'DESC']],
      limit:    parseInt(gioiHan),
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/dashboard/don-hang-moi ─────────────────────────────
exports.donHangMoi = async (req, res) => {
  try {
    const { gioiHan = 10 } = req.query;

    const data = await DonHang.findAll({
      include: [{
        model:      NguoiDung,
        attributes: ['hoTen', 'email'],
      }],
      order: [['ngayDatHang', 'DESC']],
      limit: parseInt(gioiHan),
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /api/dashboard/ton-kho-thap ─────────────────────────────
exports.tonKhoThap = async (req, res) => {
  try {
    const { nguong = 10 } = req.query; // Mặc định cảnh báo khi tồn kho < 10

    const data = await SanPhamBienThe.findAll({
      where: {
        tonKho:    { [Op.lte]: parseInt(nguong) },
        trangThai: 'hien_thi',
      },
      include: [{
        model:      SanPham,
        attributes: ['id', 'tenSanPham', 'slug'],
        where:      { trang_thai: 'hien_thi' },
      }],
      order: [['tonKho', 'ASC']],
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};