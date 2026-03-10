const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('sanpham_bienthe', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sanPhamId:      { type: DataTypes.INTEGER, allowNull: false },
  maBienThe:      { type: DataTypes.STRING(100), allowNull: false, unique: true },
  tenBienThe:     { type: DataTypes.STRING(150) },
  giaBan:         { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  giaKhuyenMai:   { type: DataTypes.DECIMAL(10, 2) },
  tonKho:         { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  trongLuong:     { type: DataTypes.DECIMAL(7, 2) },
  SKU:            { type: DataTypes.STRING(100) },
  trangThai:      { type: DataTypes.ENUM('hien_thi', 'an', 'het_hang'), defaultValue: 'hien_thi' },
  ngayTao:        { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  ngayCapNhat:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'sanpham_bienthe',
  timestamps: false,
});