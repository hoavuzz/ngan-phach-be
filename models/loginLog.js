// const { DataTypes } = require('sequelize');

// // Lưu lịch sử đăng nhập
// module.exports = (sequelize) => sequelize.define('login_log', {
//   id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   nguoiDungId:  { type: DataTypes.INTEGER },
//   email:        { type: DataTypes.STRING(100) },
//   ip:           { type: DataTypes.STRING(50) },
//   userAgent:    { type: DataTypes.TEXT },
//   trangThai:    { type: DataTypes.ENUM('success', 'fail'), defaultValue: 'success' },
//   ngayTao:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
// }, {
//   tableName: 'login_log',
//   timestamps: false,
// });