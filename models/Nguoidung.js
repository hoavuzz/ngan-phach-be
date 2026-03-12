const {
  DataTypes
} = require('sequelize');

module.exports = (sequelize) => sequelize.define('nguoidung', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  tenDangNhap: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  matKhau: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  hoTen: {
    type: DataTypes.STRING(100)
  },
  soDienThoai: {
    type: DataTypes.STRING(20)
  },
  vaiTro: {
    type: DataTypes.ENUM('khach_hang', 'quan_tri', 'nghe_nhan'),
    defaultValue: 'khach_hang'
  },
  trangThai: {
    type: DataTypes.ENUM('hoat_dong', 'khoa', 'da_xoa'),
    defaultValue: 'hoat_dong'
  },
  anhDaiDien: {
    type: DataTypes.STRING(255)
  },
  diemTichLuy: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  refreshToken: {
    type: DataTypes.TEXT,
    defaultValue: null
  }, // ← giữ lại từ model cũ
  lanDangNhapCuoi: {
    type: DataTypes.DATE
  },
  ngayTao: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  ngayCapNhat: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  refreshToken: {
    type: DataTypes.TEXT,
    defaultValue: null
  }
}, {
  tableName: 'nguoidung',
  timestamps: false,
});