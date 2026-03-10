const {
    DataTypes
} = require('sequelize');

module.exports = (sequelize) => sequelize.define('tintuc', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    tieuDe: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING(250),
        unique: true
    },
    hinhAnh: {
        type: DataTypes.STRING(300),
        allowNull: true
    },
    noiDung: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    danhMucId: {
        type: DataTypes.INTEGER
    },
    luotXem: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    ngayDang: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    trang_thai: {
        type: DataTypes.ENUM('hien_thi', 'an'),
        defaultValue: 'hien_thi'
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
    tableName: 'tintuc',
    timestamps: false,
});