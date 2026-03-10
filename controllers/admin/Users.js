const bcrypt = require('bcryptjs');
const { NguoiDung, DonHang, LoginLog } = require('../../models');
const { Op } = require('sequelize');

// ── GET /admin/users ────────────────────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const { trang = 1, gioiHan = 20, tuKhoa, vaiTro, trangThai } = req.query;
    const where = {};
    if (tuKhoa) where[Op.or] = [
      { hoTen:       { [Op.like]: `%${tuKhoa}%` } },
      { email:       { [Op.like]: `%${tuKhoa}%` } },
      { tenDangNhap: { [Op.like]: `%${tuKhoa}%` } },
      { soDienThoai: { [Op.like]: `%${tuKhoa}%` } },
    ];
    if (vaiTro)    where.vaiTro    = vaiTro;
    if (trangThai) where.trangThai = trangThai;

    const { count, rows } = await NguoiDung.findAndCountAll({
      where,
      attributes: { exclude: ['matKhau', 'refreshToken'] },
      limit:  parseInt(gioiHan),
      offset: (parseInt(trang) - 1) * parseInt(gioiHan),
      order:  [['ngayTao', 'DESC']],
    });

    res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /admin/users/:id ────────────────────────────────────────
exports.chiTiet = async (req, res) => {
  try {
    const nd = await NguoiDung.findByPk(req.params.id, {
      attributes: { exclude: ['matKhau', 'refreshToken'] },
    });
    if (!nd) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

    // Thống kê đơn hàng của user
    const tongDonHang = await DonHang.count({ where: { nguoiDungId: nd.id } });
    const tongChiTieu = await DonHang.sum('tongTien', {
      where: { nguoiDungId: nd.id, trangThai: 'da_giao' },
    });

    res.json({ ...nd.toJSON(), tongDonHang, tongChiTieu: tongChiTieu || 0 });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── POST /admin/users ───────────────────────────────────────────
exports.tao = async (req, res) => {
  try {
    const { tenDangNhap, email, matKhau, hoTen, soDienThoai, vaiTro } = req.body;
    if (!tenDangNhap || !email || !matKhau)
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });

    const ton = await NguoiDung.findOne({ where: { [Op.or]: [{ email }, { tenDangNhap }] } });
    if (ton) return res.status(400).json({ message: 'Email hoặc tên đăng nhập đã tồn tại' });

    const nd = await NguoiDung.create({
      tenDangNhap, email,
      matKhau:   await bcrypt.hash(matKhau, 10),
      hoTen, soDienThoai,
      vaiTro:    vaiTro || 'khach_hang',
      trangThai: 'hoat_dong',
    });

    res.status(201).json({ message: 'Tạo tài khoản thành công', id: nd.id });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── PUT /admin/users/:id ────────────────────────────────────────
exports.capNhat = async (req, res) => {
  try {
    const { hoTen, soDienThoai, vaiTro, trangThai, anhDaiDien, diemTichLuy } = req.body;
    await NguoiDung.update(
      { hoTen, soDienThoai, vaiTro, trangThai, anhDaiDien, diemTichLuy },
      { where: { id: req.params.id } }
    );
    res.json({ message: 'Cập nhật thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── PUT /admin/users/:id/doi-mat-khau ──────────────────────────
exports.doiMatKhau = async (req, res) => {
  try {
    const { matKhauMoi } = req.body;
    if (!matKhauMoi || matKhauMoi.length < 6)
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });

    await NguoiDung.update(
      { matKhau: await bcrypt.hash(matKhauMoi, 10) },
      { where: { id: req.params.id } }
    );
    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── PUT /admin/users/:id/khoa ───────────────────────────────────
exports.khoaTaiKhoan = async (req, res) => {
  try {
    const nd = await NguoiDung.findByPk(req.params.id);
    if (!nd) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    if (nd.vaiTro === 'quan_tri') return res.status(403).json({ message: 'Không thể khoá tài khoản quản trị' });

    const trangThaiMoi = nd.trangThai === 'khoa' ? 'hoat_dong' : 'khoa';
    await nd.update({ trangThai: trangThaiMoi });
    res.json({ message: trangThaiMoi === 'khoa' ? 'Đã khoá tài khoản' : 'Đã mở khoá tài khoản' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── DELETE /admin/users/:id ─────────────────────────────────────
exports.xoa = async (req, res) => {
  try {
    const nd = await NguoiDung.findByPk(req.params.id);
    if (!nd) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    if (nd.vaiTro === 'quan_tri') return res.status(403).json({ message: 'Không thể xoá tài khoản quản trị' });

    await nd.update({ trangThai: 'da_xoa' });
    res.json({ message: 'Đã xoá tài khoản' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

// ── GET /admin/users/:id/lich-su-dang-nhap ─────────────────────
exports.lichSuDangNhap = async (req, res) => {
  try {
    const logs = await LoginLog.findAll({
      where: { nguoiDungId: req.params.id },
      order: [['ngayTao', 'DESC']],
      limit: 20,
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};