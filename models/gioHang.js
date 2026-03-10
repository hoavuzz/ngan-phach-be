const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('giohang', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nguoiDungId:  { type: DataTypes.INTEGER },
  maPhien:      { type: DataTypes.STRING(100) },   // Session ID cho khách vãng lai
  id_bienthe:   { type: DataTypes.INTEGER, allowNull: false },
  soluong:      { type: DataTypes.INTEGER, allowNull: false },
  ngayTao:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  ngayCapNhat:  { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'giohang',
  timestamps: false,
});