const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  NguoiDung,
  DiaChiGiaoHang,
  DonHang,
  SanPhamBienThe,
  SanPham,
  LoginLog
} = require('../models');
const {
  Op
} = require('sequelize');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret_key';
const JWT_EXPIRES = '1h';
const JWT_REFRESH_EXPIRES = '7d';

// ── Helper: tạo cặp token ───────────────────────────────────────
const taoToken = (nd) => {
  const payload = {
    id: nd.id,
    vaiTro: nd.vaiTro
  };
  const accessToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES
  });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES
  });
  return {
    accessToken,
    refreshToken
  };
};

// ────────────────────────────────────────────────────────────────
// AUTH
// ────────────────────────────────────────────────────────────────

// POST /api/users/register
exports.dangKy = async (req, res) => {
  try {

    const {
      tenDangNhap,
      email,
      matKhau,
      hoTen,
      soDienThoai
    } = req.body;
    console.log("BODY:", req.body);
    if (!tenDangNhap || !email || !matKhau) {
      return res.status(400).json({
        message: 'Vui lòng điền đầy đủ: tenDangNhap, email, matKhau'
      });
    }

    if (matKhau.length < 6) {
      return res.status(400).json({
        message: 'Mật khẩu phải có ít nhất 6 ký tự'
      });
    }

    const ton = await NguoiDung.findOne({
      where: {
        [Op.or]: [{
          email
        }, {
          tenDangNhap
        }]
      }
    });

    if (ton) {
      return res.status(400).json({
        message: 'Email hoặc tên đăng nhập đã tồn tại'
      });
    }

    const hash = await bcrypt.hash(matKhau, 10);

    const nd = await NguoiDung.create({
      tenDangNhap,
      email,
      matKhau: hash,
      hoTen: hoTen || null,
      soDienThoai: soDienThoai || null,
      vaiTro: 'khach_hang',
      trangThai: 'hoat_dong',
    });

    const {
      accessToken,
      refreshToken
    } = taoToken(nd);

    await nd.update({
      refreshToken
    });

    res.status(201).json({
      message: 'Đăng ký thành công',
      accessToken,
      refreshToken,
      nguoiDung: {
        id: nd.id,
        tenDangNhap: nd.tenDangNhap,
        email: nd.email,
        hoTen: nd.hoTen
      }
    });

  } catch (err) {

    console.error("REGISTER ERROR:", err); // 👈 quan trọng

    res.status(500).json({
      message: "Lỗi server",
      error: err.message,
      stack: err.stack
    });
  }
};

// POST /api/users/login
exports.dangNhap = async (req, res) => {
  try {
    const {
      email,
      matKhau
    } = req.body;
    const ip = req.ip;
    const userAgent = req.headers['user-agent'];

    if (!email || !matKhau)
      return res.status(400).json({
        message: 'Vui lòng nhập email và mật khẩu'
      });

    const nd = await NguoiDung.findOne({
      where: {
        email
      }
    });

    if (!nd) {
      // await LoginLog.create({ email, ip, userAgent, trangThai: 'fail' });
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không đúng'
      });
    }

    const hopLe = await bcrypt.compare(matKhau, nd.matKhau);
    if (!hopLe) {
      // await LoginLog.create({ nguoiDungId: nd.id, email, ip, userAgent, trangThai: 'fail' });
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không đúng'
      });
    }

    if (nd.trangThai === 'khoa')
      return res.status(403).json({
        message: 'Tài khoản đã bị khoá, vui lòng liên hệ hỗ trợ'
      });
    if (nd.trangThai === 'da_xoa')
      return res.status(403).json({
        message: 'Tài khoản không tồn tại'
      });

    const {
      accessToken,
      refreshToken
    } = taoToken(nd);
    await nd.update({
      refreshToken,
      lanDangNhapCuoi: new Date()
    });
    // await LoginLog.create({ nguoiDungId: nd.id, email, ip, userAgent, trangThai: 'success' });

    res.json({
      message: 'Đăng nhập thành công',
      accessToken,
      refreshToken,
      nguoiDung: {
        id: nd.id,
        tenDangNhap: nd.tenDangNhap,
        email: nd.email,
        hoTen: nd.hoTen,
        vaiTro: nd.vaiTro,
        anhDaiDien: nd.anhDaiDien,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// POST /api/users/refresh-token
exports.refreshToken = async (req, res) => {
  try {
    const {
      refreshToken
    } = req.body;
    if (!refreshToken)
      return res.status(401).json({
        message: 'Không có refresh token'
      });

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    } catch {
      return res.status(403).json({
        message: 'Refresh token hết hạn hoặc không hợp lệ'
      });
    }

    const nd = await NguoiDung.findOne({
      where: {
        id: decoded.id,
        refreshToken
      }
    });
    if (!nd) return res.status(403).json({
      message: 'Refresh token không hợp lệ'
    });

    const {
      accessToken,
      refreshToken: newRT
    } = taoToken(nd);
    await nd.update({
      refreshToken: newRT
    });

    res.json({
      accessToken,
      refreshToken: newRT
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// POST /api/users/logout
exports.dangXuat = async (req, res) => {
  try {
    const {
      refreshToken
    } = req.body;
    if (refreshToken)
      await NguoiDung.update({
        refreshToken: null
      }, {
        where: {
          refreshToken
        }
      });
    res.json({
      message: 'Đăng xuất thành công'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// ────────────────────────────────────────────────────────────────
// PROFILE
// ────────────────────────────────────────────────────────────────

// GET /api/users/profile
exports.layThongTin = async (req, res) => {
  try {
    const nd = await NguoiDung.findByPk(req.user.id, {
      attributes: {
        exclude: ['matKhau', 'refreshToken']
      },
      include: [{
        model: DiaChiGiaoHang,
        where: {
          macDinh: true
        },
        required: false,
      }],
    });
    if (!nd) return res.status(404).json({
      message: 'Không tìm thấy người dùng'
    });
    res.json(nd);
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// PUT /api/users/profile
exports.capNhatThongTin = async (req, res) => {
  try {
    const {
      hoTen,
      soDienThoai,
      anhDaiDien
    } = req.body;
    await NguoiDung.update({
      hoTen,
      soDienThoai,
      anhDaiDien
    }, {
      where: {
        id: req.user.id
      }
    });
    res.json({
      message: 'Cập nhật thông tin thành công'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// PUT /api/users/password
exports.doiMatKhau = async (req, res) => {
  try {
    const {
      matKhauCu,
      matKhauMoi
    } = req.body;
    if (!matKhauCu || !matKhauMoi)
      return res.status(400).json({
        message: 'Vui lòng nhập đủ mật khẩu cũ và mới'
      });
    if (matKhauMoi.length < 6)
      return res.status(400).json({
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự'
      });

    const nd = await NguoiDung.findByPk(req.user.id);
    const hopLe = await bcrypt.compare(matKhauCu, nd.matKhau);
    if (!hopLe) return res.status(400).json({
      message: 'Mật khẩu cũ không đúng'
    });

    await nd.update({
      matKhau: await bcrypt.hash(matKhauMoi, 10)
    });
    res.json({
      message: 'Đổi mật khẩu thành công'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// ────────────────────────────────────────────────────────────────
// ĐỊA CHỈ GIAO HÀNG
// ────────────────────────────────────────────────────────────────

// GET /api/users/dia-chi
exports.layDiaChi = async (req, res) => {
  try {
    const ds = await DiaChiGiaoHang.findAll({
      where: {
        nguoiDungId: req.user.id
      },
      order: [
        ['macDinh', 'DESC'],
        ['ngayTao', 'DESC']
      ],
    });
    res.json(ds);
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// POST /api/users/dia-chi
exports.themDiaChi = async (req, res) => {
  try {
    const {
      hoTenNguoiNhan,
      soDienThoai,
      diaChiChiTiet,
      phuongXa,
      quanHuyen,
      thanhPho,
      macDinh
    } = req.body;
    if (!diaChiChiTiet || !thanhPho)
      return res.status(400).json({
        message: 'Vui lòng nhập địa chỉ chi tiết và thành phố'
      });

    if (macDinh)
      await DiaChiGiaoHang.update({
        macDinh: false
      }, {
        where: {
          nguoiDungId: req.user.id
        }
      });

    const dc = await DiaChiGiaoHang.create({
      nguoiDungId: req.user.id,
      hoTenNguoiNhan,
      soDienThoai,
      diaChiChiTiet,
      phuongXa,
      quanHuyen,
      thanhPho,
      macDinh: macDinh || false,
    });
    res.status(201).json({
      message: 'Thêm địa chỉ thành công',
      id: dc.id
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// PUT /api/users/dia-chi/:id
exports.suaDiaChi = async (req, res) => {
  try {
    const dc = await DiaChiGiaoHang.findOne({
      where: {
        id: req.params.id,
        nguoiDungId: req.user.id
      }
    });
    if (!dc) return res.status(404).json({
      message: 'Không tìm thấy địa chỉ'
    });

    const {
      hoTenNguoiNhan,
      soDienThoai,
      diaChiChiTiet,
      phuongXa,
      quanHuyen,
      thanhPho,
      macDinh
    } = req.body;
    if (macDinh)
      await DiaChiGiaoHang.update({
        macDinh: false
      }, {
        where: {
          nguoiDungId: req.user.id
        }
      });

    await dc.update({
      hoTenNguoiNhan,
      soDienThoai,
      diaChiChiTiet,
      phuongXa,
      quanHuyen,
      thanhPho,
      macDinh
    });
    res.json({
      message: 'Cập nhật địa chỉ thành công'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// PUT /api/users/dia-chi/:id/mac-dinh
exports.datMacDinh = async (req, res) => {
  try {
    const dc = await DiaChiGiaoHang.findOne({
      where: {
        id: req.params.id,
        nguoiDungId: req.user.id
      }
    });
    if (!dc) return res.status(404).json({
      message: 'Không tìm thấy địa chỉ'
    });

    await DiaChiGiaoHang.update({
      macDinh: false
    }, {
      where: {
        nguoiDungId: req.user.id
      }
    });
    await dc.update({
      macDinh: true
    });
    res.json({
      message: 'Đã đặt địa chỉ mặc định'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// DELETE /api/users/dia-chi/:id
exports.xoaDiaChi = async (req, res) => {
  try {
    const dem = await DiaChiGiaoHang.destroy({
      where: {
        id: req.params.id,
        nguoiDungId: req.user.id
      }
    });
    if (!dem) return res.status(404).json({
      message: 'Không tìm thấy địa chỉ'
    });
    res.json({
      message: 'Đã xoá địa chỉ'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// ────────────────────────────────────────────────────────────────
// YÊU THÍCH
// ────────────────────────────────────────────────────────────────

// GET /api/users/yeu-thich
exports.layYeuThich = async (req, res) => {
  try {
    const ds = await SanPhamYeuThich.findAll({
      where: {
        nguoiDungId: req.user.id
      },
      include: [{
        model: SanPhamBienThe,
        attributes: ['id', 'tenBienThe', 'giaBan', 'giaKhuyenMai', 'tonKho'],
        include: [{
          model: SanPham,
          attributes: ['id', 'tenSanPham', 'slug'],
          include: [{
            model: SanPhamHinhAnh,
            where: {
              anhChinh: true
            },
            required: false,
            limit: 1
          }],
        }],
      }],
      order: [
        ['ngayThem', 'DESC']
      ],
    });
    res.json(ds);
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// POST /api/users/yeu-thich
exports.themYeuThich = async (req, res) => {
  try {
    const {
      bienTheId
    } = req.body;
    if (!bienTheId)
      return res.status(400).json({
        message: 'Vui lòng chọn sản phẩm'
      });

    const [item, created] = await SanPhamYeuThich.findOrCreate({
      where: {
        nguoiDungId: req.user.id,
        bienTheId
      },
      defaults: {
        nguoiDungId: req.user.id,
        bienTheId
      },
    });

    if (!created) return res.status(400).json({
      message: 'Sản phẩm đã có trong danh sách yêu thích'
    });
    res.status(201).json({
      message: 'Đã thêm vào yêu thích',
      id: item.id
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// DELETE /api/users/yeu-thich/:bienTheId
exports.xoaYeuThich = async (req, res) => {
  try {
    const dem = await SanPhamYeuThich.destroy({
      where: {
        bienTheId: req.params.bienTheId,
        nguoiDungId: req.user.id
      },
    });
    if (!dem) return res.status(404).json({
      message: 'Không tìm thấy trong yêu thích'
    });
    res.json({
      message: 'Đã xoá khỏi yêu thích'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// ────────────────────────────────────────────────────────────────
// LỊCH SỬ ĐƠN HÀNG (xem nhanh trong profile)
// ────────────────────────────────────────────────────────────────

// GET /api/users/don-hang
exports.lichSuDonHang = async (req, res) => {
  try {
    const {
      trang = 1, gioiHan = 5, trangThai
    } = req.query;
    const where = {
      nguoiDungId: req.user.id
    };
    if (trangThai) where.trangThai = trangThai;

    const {
      count,
      rows
    } = await DonHang.findAndCountAll({
      where,
      attributes: ['id', 'maDonHang', 'tongTien', 'trangThai', 'trangThaiThanhToan', 'ngayDatHang'],
      limit: parseInt(gioiHan),
      offset: (parseInt(trang) - 1) * parseInt(gioiHan),
      order: [
        ['ngayDatHang', 'DESC']
      ],
    });

    res.json({
      total: count,
      trang: parseInt(trang),
      gioiHan: parseInt(gioiHan),
      data: rows
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// ────────────────────────────────────────────────────────────────
// ĐIỂM TÍCH LUỸ
// ────────────────────────────────────────────────────────────────

// GET /api/users/diem-tich-luy
exports.xemDiemTichLuy = async (req, res) => {
  try {
    const nd = await NguoiDung.findByPk(req.user.id, {
      attributes: ['id', 'hoTen', 'email', 'diemTichLuy'],
    });
    res.json({
      diemTichLuy: nd.diemTichLuy,
      quyDoi: `${nd.diemTichLuy * 1000} VNĐ`, // 1 điểm = 1000đ
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};
exports.danhSach = async (req, res) => {
  try {

    const users = await NguoiDung.findAll({
      attributes: ['id', 'tenDangNhap', 'email', 'hoTen', 'vaiTro', 'trangThai']
    });

    res.json(users);

  } catch (err) {

    res.status(500).json({
      message: "Lỗi server",
      error: err.message
    });

  }
};