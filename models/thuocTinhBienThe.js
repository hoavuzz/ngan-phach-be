const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('thuoctinhbienthe', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tenThuocTinh:   { type: DataTypes.STRING(100), allowNull: false, unique: true },
  tenHienThi:     { type: DataTypes.STRING(100) },
  moTa:           { type: DataTypes.TEXT },
  thuTuHienThi:   { type: DataTypes.INTEGER, defaultValue: 0 },
  ngayTao:        { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  ngayCapNhat:    { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'thuoctinhbienthe',
  timestamps: false,
});