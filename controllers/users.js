const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  NguoiDung,
  DiaChiGiaoHang,
  DonHang,
  DonHangChiTiet,
  SanPhamBienThe,
  SanPham,
  SanPhamHinhAnh,
  LoginLog
} = require('../models');
const {
  sequelize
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

// GET /api/users/don-hang - Lấy danh sách đơn hàng
exports.lichSuDonHang = async (req, res) => {
  try {
    const {
      trang = 1, gioiHan = 5, trangThai
    } = req.query;

    // Lấy userId từ req.user (đã xác thực)
    const userId = req.user.id;

    console.log(`📦 Lấy đơn hàng cho user: ${userId}`);

    const where = {
      nguoiDungId: userId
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
    console.error('Lỗi lịch sử đơn hàng:', err);
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// PUT /api/users/don-hang/:id/huy - Hủy đơn hàng
exports.huyDonHang = async (req, res) => {
  try {
    const {
      id
    } = req.params;
    const userId = req.user.id;
    const lyDoHuy = req.body.lyDoHuy || 'Khách hàng hủy';

    console.log(`🗑️ Hủy đơn hàng ${id} của user ${userId}`);

    // Kiểm tra đơn hàng
    const donHang = await DonHang.findOne({
      where: {
        id: id,
        nguoiDungId: userId
      }
    });

    if (!donHang) {
      return res.status(404).json({
        message: 'Không tìm thấy đơn hàng'
      });
    }

    if (donHang.trangThai !== 'cho_xac_nhan') {
      return res.status(400).json({
        message: 'Chỉ có thể hủy đơn hàng khi đang ở trạng thái chờ xác nhận'
      });
    }

    // Cập nhật trạng thái
    await donHang.update({
      trangThai: 'da_huy',
      lyDoHuy: lyDoHuy
    });

    res.json({
      success: true,
      message: 'Hủy đơn hàng thành công'
    });
  } catch (err) {
    console.error('❌ Lỗi hủy đơn hàng:', err);
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};

// GET /api/users/don-hang/:id - Lấy chi tiết đơn hàng
exports.chiTietDonHang = async (req, res) => {
  try {
    const {
      id
    } = req.params;

    // Lấy userId từ req.user (đã xác thực)
    const userId = req.user.id;

    console.log(`🔍 Lấy chi tiết đơn hàng ${id} của user ${userId}`);

    // 1. Lấy thông tin đơn hàng
    const donHang = await DonHang.findOne({
      where: {
        id: id,
        nguoiDungId: userId
      },
      raw: true
    });

    if (!donHang) {
      return res.status(404).json({
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // 2. Lấy thông tin địa chỉ (chỉ lấy của user hiện tại)
    let diaChi = null;
    if (donHang.diaChiId) {
      diaChi = await DiaChiGiaoHang.findOne({
        where: {
          id: donHang.diaChiId,
          nguoiDungId: userId // Đảm bảo địa chỉ thuộc về user này
        }
      });
    }

    // 3. Lấy chi tiết sản phẩm kèm hình ảnh
    const chiTietRaw = await sequelize.query(`
      SELECT 
        dc.*,
        bt.id as bienThe_id,
        bt.tenBienThe,
        bt.giaBan,
        bt.giaKhuyenMai,
        sp.id as sanPham_id,
        sp.tenSanPham,
        ha.duongDan as hinhAnh
      FROM donhang_chitiet dc
      LEFT JOIN sanpham_bienthe bt ON dc.bienTheId = bt.id
      LEFT JOIN sanpham sp ON bt.sanPhamId = sp.id
      LEFT JOIN sanpham_hinhanh ha ON sp.id = ha.sanPhamId AND ha.anhChinh = 1
      WHERE dc.donHangId = :donHangId
    `, {
      replacements: {
        donHangId: id
      },
      type: sequelize.QueryTypes.SELECT
    });

    console.log('📦 Chi tiết sản phẩm:', chiTietRaw.length, 'sản phẩm');

    // Format lại dữ liệu địa chỉ
    const diaChiData = diaChi ? {
      id: diaChi.id,
      hoTen: diaChi.hoTenNguoiNhan,
      soDienThoai: diaChi.soDienThoai,
      diaChiChiTiet: diaChi.diaChiChiTiet,
      phuongXa: diaChi.phuongXa,
      quanHuyen: diaChi.quanHuyen,
      tinhThanh: diaChi.thanhPho,
      quocGia: diaChi.quocGia
    } : null;

    // Format lại chi tiết sản phẩm cho FE
    const chiTietData = chiTietRaw.map(item => ({
      id: item.id,
      donHangId: item.donHangId,
      bienTheId: item.bienTheId,
      soLuong: item.soLuong,
      giaBanLucMua: item.giaBanLucMua,
      giaKhuyenMaiLucMua: item.giaKhuyenMaiLucMua,
      thanhTien: item.thanhTien,
      bienThe: item.bienThe_id ? {
        id: item.bienThe_id,
        tenBienThe: item.tenBienThe,
        giaBan: item.giaBan,
        giaKhuyenMai: item.giaKhuyenMai,
        sanPham: item.sanPham_id ? {
          id: item.sanPham_id,
          tenSanPham: item.tenSanPham,
          hinhAnh: item.hinhAnh || 'https://via.placeholder.com/80'
        } : null
      } : null
    }));

    // Gộp dữ liệu
    const result = {
      id: donHang.id,
      maDonHang: donHang.maDonHang,
      tongTien: donHang.tongTien,
      trangThai: donHang.trangThai,
      trangThaiThanhToan: donHang.trangThaiThanhToan,
      ngayDatHang: donHang.ngayDatHang,
      diaChiId: donHang.diaChiId,
      phiVanChuyen: donHang.phiVanChuyen,
      ghiChu: donHang.ghiChu,
      diaChi: diaChiData,
      chiTiet: chiTietData
    };

    console.log('✅ Kết quả trả về cho user:', userId);
    res.json(result);
  } catch (err) {
    console.error('❌ LỖI CHI TIẾT ĐƠN HÀNG:', err);
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message,
      stack: err.stack
    });
  }
};

// GET /api/users/dia-chi/:id - Lấy thông tin địa chỉ theo ID
exports.layDiaChiTheoId = async (req, res) => {
  try {
    const {
      id
    } = req.params;

    // Lấy userId từ req.user (đã xác thực)
    const userId = req.user.id;

    console.log(`📍 Lấy địa chỉ ${id} của user ${userId}`);

    const diaChi = await DiaChiGiaoHang.findOne({
      where: {
        id: id,
        nguoiDungId: userId
      }
    });

    if (!diaChi) {
      return res.status(404).json({
        message: 'Không tìm thấy địa chỉ'
      });
    }

    // Chuyển đổi tên field cho FE
    const result = {
      id: diaChi.id,
      hoTen: diaChi.hoTenNguoiNhan,
      soDienThoai: diaChi.soDienThoai,
      diaChiChiTiet: diaChi.diaChiChiTiet,
      phuongXa: diaChi.phuongXa,
      quanHuyen: diaChi.quanHuyen,
      tinhThanh: diaChi.thanhPho,
      quocGia: diaChi.quocGia,
      macDinh: diaChi.macDinh
    };

    res.json(result);
  } catch (err) {
    console.error('❌ Lỗi lấy địa chỉ:', err);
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