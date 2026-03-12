// const { DataTypes } = require('sequelize');

// module.exports = (sequelize) => sequelize.define('sanpham_yeuthich', {
//   id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   nguoiDungId:  { type: DataTypes.INTEGER, allowNull: false },
//   sanPhamId:    { type: DataTypes.INTEGER },
//   bienTheId:    { type: DataTypes.INTEGER },
//   ghiChu:       { type: DataTypes.TEXT },
//   ngayThem:     { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
//   ngayCapNhat:  { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
// }, {
//   tableName: 'sanpham_yeuthich',
//   timestamps: false,
// });