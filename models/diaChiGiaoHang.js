const {
  DataTypes
} = require('sequelize');

module.exports = (sequelize) => sequelize.define('diachigiaohang', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nguoiDungId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  hoTenNguoiNhan: {
    type: DataTypes.STRING(100)
  },
  soDienThoai: {
    type: DataTypes.STRING(20)
  },
  diaChiChiTiet: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  phuongXa: {
    type: DataTypes.STRING(100)
  },
  quanHuyen: {
    type: DataTypes.STRING(100)
  },
  thanhPho: {
    type: DataTypes.STRING(100)
  },
  quocGia: {
    type: DataTypes.STRING(100),
    defaultValue: 'Việt Nam'
  },
  macDinh: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  ngayTao: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  ngayCapNhat: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
}, {
  tableName: 'diachigiaohang',
  timestamps: false,
});