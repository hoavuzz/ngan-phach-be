const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('sanpham_giatrithuoctinh', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  thuocTinhId:    { type: DataTypes.INTEGER, allowNull: false },
  giaTri:         { type: DataTypes.STRING(100), allowNull: false },
  giaTriHienThi:  { type: DataTypes.STRING(100) },
  thuTuHienThi:   { type: DataTypes.INTEGER, defaultValue: 0 },
  ngayTao:        { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  ngayCapNhat:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'sanpham_giatrithuoctinh',
  timestamps: false,
});