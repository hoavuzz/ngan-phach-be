const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('danhmuc_tintuc', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tenDanhMuc:   { type: DataTypes.STRING(100), allowNull: false },
  slug:         { type: DataTypes.STRING(150), unique: true },
  moTa:         { type: DataTypes.TEXT },
  trang_thai:   { type: DataTypes.ENUM('hien_thi', 'an'), defaultValue: 'hien_thi' },
}, {
  tableName: 'danhmuc_tintuc',
  timestamps: false,
});