const {
  DataTypes
} = require('sequelize');

module.exports = (sequelize) => {
  const DonHang = sequelize.define('donhang', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    maDonHang: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    nguoiDungId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    diaChiId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    maGiamGiaId: {
      type: DataTypes.INTEGER
    },
    phiVanChuyen: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    tongTien: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    phuongThucThanhToan: {
      type: DataTypes.ENUM('cod', 'chuyen_khoan', 'momo', 'vnpay', 'zalopay', 'paypal', 'the_quoc_te', 'tra_gop'),
      defaultValue: 'cod'
    },
    trangThaiThanhToan: {
      type: DataTypes.ENUM('chua_thanh_toan', 'da_thanh_toan', 'that_bai', 'dang_xu_ly', 'hoan_tien'),
      defaultValue: 'chua_thanh_toan'
    },
    maGiaoDich: {
      type: DataTypes.STRING(100)
    },
    thoiGianThanhToan: {
      type: DataTypes.DATE
    },
    soTien: {
      type: DataTypes.DECIMAL(12, 2)
    },
    trangThai: {
      type: DataTypes.ENUM('cho_xac_nhan', 'da_xac_nhan', 'dang_dong_goi', 'dang_giao', 'da_giao', 'da_huy', 'hoan_tra'),
      defaultValue: 'cho_xac_nhan'
    },
    ghiChu: {
      type: DataTypes.TEXT
    },
    lyDoHuy: {
      type: DataTypes.TEXT
    },
    ngayDatHang: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
  }, {
    tableName: 'donhang',
    timestamps: false,
  });

  // Thêm association ở đây
  DonHang.associate = (models) => {
    // Liên kết với bảng diachigiaohang
    DonHang.belongsTo(models.DiaChiGiaoHang, {
      foreignKey: 'diaChiId',
      as: 'diaChi'
    });

    // Liên kết với bảng nguoidung (nếu cần)
    DonHang.belongsTo(models.NguoiDung, {
      foreignKey: 'nguoiDungId',
      as: 'nguoiDung'
    });

    // Liên kết với bảng donhang_chitiet (nếu có)
    DonHang.hasMany(models.DonHangChiTiet, {
      foreignKey: 'donHangId',
      as: 'chiTiet'
    });
  };

  return DonHang;
};