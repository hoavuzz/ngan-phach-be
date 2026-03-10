const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('sanpham_bienthe_giatrithuoctinh', {
  id:                 { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  bienTheId:          { type: DataTypes.INTEGER, allowNull: false },
  giaTriThuocTinhId:  { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'sanpham_bienthe_giatrithuoctinh',
  timestamps: false,
});