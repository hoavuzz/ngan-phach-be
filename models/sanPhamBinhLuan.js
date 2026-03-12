const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('sanpham_binhluan', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sanPhamId:      { type: DataTypes.INTEGER, allowNull: false },
  nguoiDungId:    { type: DataTypes.INTEGER, allowNull: false },
  noiDung:        { type: DataTypes.TEXT, allowNull: false },
  binhLuanChaId:  { type: DataTypes.INTEGER, defaultValue: null },
  daDuyet:        { type: DataTypes.BOOLEAN, defaultValue: false },
  ngayTao:        { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  ngayCapNhat:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'sanpham_binhluan',
  timestamps: false,
});