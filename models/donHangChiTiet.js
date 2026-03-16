const {
  DataTypes
} = require('sequelize');

module.exports = (sequelize) => {
  const DonHangChiTiet = sequelize.define('donhang_chitiet', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    donHangId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    bienTheId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    soLuong: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    giaBanLucMua: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    giaKhuyenMaiLucMua: {
      type: DataTypes.DECIMAL(10, 2)
    },
    thanhTien: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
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
    tableName: 'donhang_chitiet',
    timestamps: false,
  });

  // Thêm association
  DonHangChiTiet.associate = (models) => {
    // Liên kết với bảng sanpham_bienthe
    DonHangChiTiet.belongsTo(models.SanPhamBienThe, {
      foreignKey: 'bienTheId',
      as: 'bienThe' // Alias này là 'bienThe'
    });

    // Liên kết với bảng donhang
    DonHangChiTiet.belongsTo(models.DonHang, {
      foreignKey: 'donHangId',
      as: 'donHang'
    });
  };

  return DonHangChiTiet;
};