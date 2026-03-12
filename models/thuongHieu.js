const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('thuong_hieu', {
  id:               { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ten_thuong_hieu:  { type: DataTypes.STRING(100), allowNull: false, unique: true },
  slug:             { type: DataTypes.STRING(150), allowNull: false, unique: true },
  mo_ta:            { type: DataTypes.TEXT },
  logo:             { type: DataTypes.STRING(255) },
  website:          { type: DataTypes.STRING(255) },
  trang_thai:       { type: DataTypes.ENUM('hien_thi', 'an'), defaultValue: 'hien_thi' },
  thu_tu_hien_thi:  { type: DataTypes.INTEGER, defaultValue: 0 },
}, {
  tableName: 'thuong_hieu',
  timestamps: false,
});