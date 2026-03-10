const {
  Sequelize
} = require('sequelize');

const sequelize = new Sequelize('ngan_phach', 'root', '04102005', {
  host: 'localhost',
  dialect: 'mysql',
  timezone: '+07:00',
  logging: false,
});

// ========== IMPORT MODELS ==========
const Banner = require('./banner.js')(sequelize);
const DanhMucNhacCu = require('./danhMucNhacCu')(sequelize);
const DanhMucTinTuc = require('./danhMucTinTuc')(sequelize);
const ThuongHieu = require('./thuongHieu')(sequelize);
const NguoiDung = require('./Nguoidung')(sequelize);
const DiaChiGiaoHang = require('./diaChiGiaoHang')(sequelize);
const MaGiamGia = require('./maGiamGia')(sequelize);
const SanPham = require('./sanPham')(sequelize);
const SanPhamBienThe = require('./sanPhamBienThe')(sequelize);
const ThuocTinhBienThe = require('./thuocTinhBienThe')(sequelize);
const SanPhamGiaTriThuocTinh = require('./sanPhamGiaTriThuocTinh')(sequelize);
const SanPhamBienTheGiaTriThuocTinh = require('./sanPhamBienTheGiaTriThuocTinh')(sequelize);
const SanPhamHinhAnh = require('./sanPhamHinhAnh')(sequelize);
const SanPhamBinhLuan = require('./sanPhamBinhLuan')(sequelize);
// const SanPhamDanhGia                = require('./sanPhamDanhGia')(sequelize);
// const SanPhamYeuThich               = require('./sanPhamYeuThich')(sequelize);
const GioHang = require('./gioHang')(sequelize);
const DonHang = require('./donHang')(sequelize);
const DonHangChiTiet = require('./donHangChiTiet')(sequelize);
const TinTuc = require('./tinTuc')(sequelize);
// const LoginLog                      = require('./loginLog')(sequelize);      // ✅ thêm
const TokenBlacklist = require('./tokenBlacklist')(sequelize); // ✅ thêm

// ========== ASSOCIATIONS ==========

// DanhMucNhacCu tự tham chiếu (cha - con)
DanhMucNhacCu.hasMany(DanhMucNhacCu, {
  foreignKey: 'danhMucChaId',
  as: 'danhMucCon'
});
DanhMucNhacCu.belongsTo(DanhMucNhacCu, {
  foreignKey: 'danhMucChaId',
  as: 'danhMucCha'
});

// ThuongHieu - SanPham
ThuongHieu.hasMany(SanPham, {
  foreignKey: 'thuong_hieu_id'
});
SanPham.belongsTo(ThuongHieu, {
  foreignKey: 'thuong_hieu_id'
});

// DanhMucNhacCu - SanPham
DanhMucNhacCu.hasMany(SanPham, {
  foreignKey: 'danhMucId'
});
SanPham.belongsTo(DanhMucNhacCu, {
  foreignKey: 'danhMucId'
});

// SanPham - SanPhamBienThe
SanPham.hasMany(SanPhamBienThe, {
  foreignKey: 'sanPhamId'
});
SanPhamBienThe.belongsTo(SanPham, {
  foreignKey: 'sanPhamId'
});

// SanPham - SanPhamHinhAnh
SanPham.hasMany(SanPhamHinhAnh, {
  foreignKey: 'sanPhamId'
});
SanPhamHinhAnh.belongsTo(SanPham, {
  foreignKey: 'sanPhamId'
});

// SanPhamBienThe - SanPhamHinhAnh
SanPhamBienThe.hasMany(SanPhamHinhAnh, {
  foreignKey: 'bienTheId'
});
SanPhamHinhAnh.belongsTo(SanPhamBienThe, {
  foreignKey: 'bienTheId'
});

// ThuocTinhBienThe - SanPhamGiaTriThuocTinh
ThuocTinhBienThe.hasMany(SanPhamGiaTriThuocTinh, {
  foreignKey: 'thuocTinhId'
});
SanPhamGiaTriThuocTinh.belongsTo(ThuocTinhBienThe, {
  foreignKey: 'thuocTinhId'
});

// SanPhamBienThe <-> SanPhamGiaTriThuocTinh (nhiều - nhiều)
SanPhamBienThe.belongsToMany(SanPhamGiaTriThuocTinh, {
  through: SanPhamBienTheGiaTriThuocTinh,
  foreignKey: 'bienTheId',
  otherKey: 'giaTriThuocTinhId',
});
SanPhamGiaTriThuocTinh.belongsToMany(SanPhamBienThe, {
  through: SanPhamBienTheGiaTriThuocTinh,
  foreignKey: 'giaTriThuocTinhId',
  otherKey: 'bienTheId',
});

// SanPham - SanPhamBinhLuan
SanPham.hasMany(SanPhamBinhLuan, {
  foreignKey: 'sanPhamId'
});
SanPhamBinhLuan.belongsTo(SanPham, {
  foreignKey: 'sanPhamId'
});

// NguoiDung - SanPhamBinhLuan
NguoiDung.hasMany(SanPhamBinhLuan, {
  foreignKey: 'nguoiDungId'
});
SanPhamBinhLuan.belongsTo(NguoiDung, {
  foreignKey: 'nguoiDungId'
});

// SanPhamBinhLuan tự tham chiếu (cha - con)
SanPhamBinhLuan.hasMany(SanPhamBinhLuan, {
  foreignKey: 'binhLuanChaId',
  as: 'binhLuanCon'
});
SanPhamBinhLuan.belongsTo(SanPhamBinhLuan, {
  foreignKey: 'binhLuanChaId',
  as: 'binhLuanCha'
});

// // NguoiDung - SanPhamDanhGia
// NguoiDung.hasMany(SanPhamDanhGia,     { foreignKey: 'nguoiDungId' });
// SanPhamDanhGia.belongsTo(NguoiDung,   { foreignKey: 'nguoiDungId' });

// NguoiDung - SanPhamYeuThich
// NguoiDung.hasMany(SanPhamYeuThich,    { foreignKey: 'nguoiDungId' });
// SanPhamYeuThich.belongsTo(NguoiDung,  { foreignKey: 'nguoiDungId' });

// SanPham - SanPhamYeuThich
// SanPham.hasMany(SanPhamYeuThich,      { foreignKey: 'sanPhamId' });
// SanPhamYeuThich.belongsTo(SanPham,    { foreignKey: 'sanPhamId' });

// SanPhamBienThe - SanPhamYeuThich
// SanPhamBienThe.hasMany(SanPhamYeuThich,   { foreignKey: 'bienTheId' });
// SanPhamYeuThich.belongsTo(SanPhamBienThe, { foreignKey: 'bienTheId' });

// NguoiDung - DiaChiGiaoHang
NguoiDung.hasMany(DiaChiGiaoHang, {
  foreignKey: 'nguoiDungId'
});
DiaChiGiaoHang.belongsTo(NguoiDung, {
  foreignKey: 'nguoiDungId'
});

// NguoiDung - GioHang
NguoiDung.hasMany(GioHang, {
  foreignKey: 'nguoiDungId'
});
GioHang.belongsTo(NguoiDung, {
  foreignKey: 'nguoiDungId'
});

// SanPhamBienThe - GioHang
SanPhamBienThe.hasMany(GioHang, {
  foreignKey: 'id_bienthe'
});
GioHang.belongsTo(SanPhamBienThe, {
  foreignKey: 'id_bienthe'
});

// NguoiDung - DonHang
NguoiDung.hasMany(DonHang, {
  foreignKey: 'nguoiDungId'
});
DonHang.belongsTo(NguoiDung, {
  foreignKey: 'nguoiDungId'
});

// DiaChiGiaoHang - DonHang
DiaChiGiaoHang.hasMany(DonHang, {
  foreignKey: 'diaChiId'
});
DonHang.belongsTo(DiaChiGiaoHang, {
  foreignKey: 'diaChiId'
});

// MaGiamGia - DonHang
MaGiamGia.hasMany(DonHang, {
  foreignKey: 'maGiamGiaId'
});
DonHang.belongsTo(MaGiamGia, {
  foreignKey: 'maGiamGiaId'
});

// DonHang - DonHangChiTiet
DonHang.hasMany(DonHangChiTiet, {
  foreignKey: 'donHangId'
});
DonHangChiTiet.belongsTo(DonHang, {
  foreignKey: 'donHangId'
});

// SanPhamBienThe - DonHangChiTiet
SanPhamBienThe.hasMany(DonHangChiTiet, {
  foreignKey: 'bienTheId'
});
DonHangChiTiet.belongsTo(SanPhamBienThe, {
  foreignKey: 'bienTheId'
});

// DonHangChiTiet - SanPhamDanhGia
// DonHangChiTiet.hasMany(SanPhamDanhGia,    { foreignKey: 'chitietdonhang_id' });
// SanPhamDanhGia.belongsTo(DonHangChiTiet,  { foreignKey: 'chitietdonhang_id' });

// DanhMucTinTuc - TinTuc
DanhMucTinTuc.hasMany(TinTuc, {
  foreignKey: 'danhMucId'
});
TinTuc.belongsTo(DanhMucTinTuc, {
  foreignKey: 'danhMucId'
});

// // NguoiDung - LoginLog
// NguoiDung.hasMany(LoginLog,           { foreignKey: 'nguoiDungId' });
// LoginLog.belongsTo(NguoiDung,         { foreignKey: 'nguoiDungId' });

// ========== EXPORT ==========
module.exports = {
  sequelize,
  Banner,
  DanhMucNhacCu,
  DanhMucTinTuc,
  ThuongHieu,
  NguoiDung,
  DiaChiGiaoHang,
  MaGiamGia,
  SanPham,
  SanPhamBienThe,
  ThuocTinhBienThe,
  SanPhamGiaTriThuocTinh,
  SanPhamBienTheGiaTriThuocTinh,
  SanPhamHinhAnh,
  SanPhamBinhLuan,
  // SanPhamDanhGia,
  // SanPhamYeuThich,
  GioHang,
  DonHang,
  DonHangChiTiet,
  TinTuc,
  // LoginLog,       // ✅ thêm
  TokenBlacklist, // ✅ thêm
};