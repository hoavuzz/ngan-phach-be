const { DataTypes } = require('sequelize');

// Dùng để blacklist JWT token sau khi logout
module.exports = (sequelize) => sequelize.define('token_blacklist', {
  id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  token:      { type: DataTypes.TEXT, allowNull: false },
  expiredAt:  { type: DataTypes.DATE, allowNull: false },
  ngayTao:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'token_blacklist',
  timestamps: false,
});