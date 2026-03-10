const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('sanpham', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tenSanPham:     { type: DataTypes.STRING(150), allowNull: false },
  slug:           { type: DataTypes.STRING(200), unique: true },
  moTaNgan:       { type: DataTypes.TEXT },
  moTaChiTiet:    { type: DataTypes.TEXT, allowNull: false },
  videoDemo:      { type: DataTypes.STRING(255) },
  nguonGoc:       { type: DataTypes.STRING(100) },
  chatLieu:       { type: DataTypes.STRING(150) },
  xuatXu:         { type: DataTypes.STRING(100) },
  ngheNhan:       { type: DataTypes.STRING(150) },
  giaThamKhao:    { type: DataTypes.DECIMAL(10, 2) },
  luotXem:        { type: DataTypes.INTEGER, defaultValue: 0 },
  luotBan:        { type: DataTypes.INTEGER, defaultValue: 0 },
  trangThai:      { type: DataTypes.ENUM('nhap', 'hien_thi', 'an'), defaultValue: 'nhap' },
  danhMucId:      { type: DataTypes.INTEGER, allowNull: false },
  thuong_hieu_id: { type: DataTypes.INTEGER },
  trang_thai:     { type: DataTypes.ENUM('hien_thi', 'an'), defaultValue: 'hien_thi' },
  ngayTao:        { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  ngayCapNhat:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'sanpham',
  timestamps: false,
});