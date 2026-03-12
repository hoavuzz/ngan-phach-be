const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('banner', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  url:            { type: DataTypes.STRING(255), allowNull: false },
  vitri:          { type: DataTypes.STRING(100), allowNull: false },
  thuTuHienThi:   { type: DataTypes.INTEGER, defaultValue: 0 },
  trangThai:      { type: DataTypes.ENUM('hien_thi', 'an'), defaultValue: 'hien_thi' },
  ngayTao:        { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'banner',
  timestamps: false,
});