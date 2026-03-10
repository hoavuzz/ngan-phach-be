// const { DataTypes } = require('sequelize');

// module.exports = (sequelize) => sequelize.define('sanpham_danhgia', {
//   id:                   { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   nguoiDungId:          { type: DataTypes.INTEGER, allowNull: false },
//   chitietdonhang_id:    { type: DataTypes.INTEGER },
//   soSao:                { type: DataTypes.INTEGER, allowNull: false },
//   nhanXet:              { type: DataTypes.TEXT },
//   daDuyet:              { type: DataTypes.BOOLEAN, defaultValue: false },
//   ngayTao:              { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
//   ngayCapNhat:          { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
// }, {
//   tableName: 'sanpham_danhgia',
//   timestamps: false,
// });