const {
    DataTypes
} = require('sequelize');

module.exports = (sequelize) => sequelize.define('sanpham_hinhanh', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    sanPhamId: {
        type: DataTypes.INTEGER
    },
    bienTheId: {
        type: DataTypes.INTEGER
    },
    duongDan: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    moTaAnh: {
        type: DataTypes.STRING(255)
    },
    anhChinh: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    thuTuHienThi: {
        type: DataTypes.INTEGER,
        defaultValue: 0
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
    tableName: 'sanpham_hinhanh',
    timestamps: false,
});