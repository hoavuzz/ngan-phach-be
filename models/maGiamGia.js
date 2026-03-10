const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('magiamgia', {
  id:                 { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  maCode:             { type: DataTypes.STRING(50), allowNull: false, unique: true },
  loaiGiam:           { type: DataTypes.ENUM('co_dinh', 'phan_tram'), allowNull: false },
  giaTriGiam:         { type: DataTypes.DECIMAL(10, 2) },                      // Giảm cố định (VNĐ)
  phanTramGiam:       { type: DataTypes.DECIMAL(5, 2) },                       // Phần trăm giảm
  giaTriGiamToiDa:    { type: DataTypes.DECIMAL(10, 2) },                      // Giảm tối đa nếu dùng %
  donHangToiThieu:    { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  ngayBatDau:         { type: DataTypes.DATE },
  ngayHetHan:         { type: DataTypes.DATE },
  soLanDungToiDa:     { type: DataTypes.INTEGER },                             // NULL = không giới hạn
  daSuDung:           { type: DataTypes.INTEGER, defaultValue: 0 },
  trangThai:          { type: DataTypes.ENUM('hoat_dong', 'tam_dung', 'het_han'), defaultValue: 'hoat_dong' },
  moTa:               { type: DataTypes.TEXT },
  ngayTao:            { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  ngayCapNhat:        { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'magiamgia',
  timestamps: false,
});