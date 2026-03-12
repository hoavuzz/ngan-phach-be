const {
  DataTypes
} = require('sequelize');

module.exports = (sequelize) => sequelize.define('danhmuc_nhaccu', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  tenDanhMuc: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(150),
    unique: true
  },
  moTa: {
    type: DataTypes.TEXT
  },
  danhMucChaId: {
    type: DataTypes.INTEGER,
    defaultValue: null
  },
  thuTuHienThi: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  trang_thai: {
    type: DataTypes.ENUM('hien_thi', 'an'),
    defaultValue: 'hien_thi'
  },
}, {
  tableName: 'danhmuc_nhaccu',
  timestamps: false,
});