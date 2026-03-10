const {
    TinTuc,
    DanhMucTinTuc
} = require('../models');
const {
    Op
} = require('sequelize');

// ── GET /api/tintuc ─────────────────────────────────────────────
exports.danhSach = async (req, res) => {
    try {
        const {
            trang = 1, gioiHan = 10, danhMucId, tuKhoa
        } = req.query;
        const where = {
            trang_thai: 'hien_thi'
        };
        if (danhMucId) where.danhMucId = danhMucId;
        if (tuKhoa) where.tieuDe = {
            [Op.like]: `%${tuKhoa}%`
        };

        const {
            count,
            rows
        } = await TinTuc.findAndCountAll({
            where,
            attributes: ['id', 'tieuDe', 'slug', 'danhMucId', 'luotXem', 'ngayDang'],
            include: [{
                model: DanhMucTinTuc,
                attributes: ['id', 'tenDanhMuc', 'slug']
            }],
            limit: parseInt(gioiHan),
            offset: (parseInt(trang) - 1) * parseInt(gioiHan),
            order: [
                ['ngayDang', 'DESC']
            ],
        });
        res.json({
            total: count,
            trang: parseInt(trang),
            gioiHan: parseInt(gioiHan),
            data: rows
        });
    } catch (err) {
        res.status(500).json({
            message: 'Lỗi server',
            error: err.message
        });
    }
};

// ── GET /api/tintuc/noi-bat ─────────────────────────────────────
exports.noiBat = async (req, res) => {
    try {
        const data = await TinTuc.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            attributes: ['id', 'tieuDe', 'slug', 'luotXem', 'ngayDang'],
            order: [
                ['luotXem', 'DESC']
            ],
            limit: 5,
        });
        res.json(data);
    } catch (err) {
        res.status(500).json({
            message: 'Lỗi server',
            error: err.message
        });
    }
};

// ── GET /api/tintuc/:slug ───────────────────────────────────────
exports.chiTiet = async (req, res) => {
    try {
        const tt = await TinTuc.findOne({
            where: {
                slug: req.params.slug,
                trang_thai: 'hien_thi'
            },
            include: [{
                model: DanhMucTinTuc,
                attributes: ['id', 'tenDanhMuc', 'slug']
            }],
        });
        if (!tt) return res.status(404).json({
            message: 'Không tìm thấy tin tức'
        });
        await tt.increment('luotXem');
        res.json(tt);
    } catch (err) {
        res.status(500).json({
            message: 'Lỗi server',
            error: err.message
        });
    }
};

// ── GET /api/tintuc/home ─────────────────────────────────────
exports.tinChoHome = async (req, res) => {
    try {

        const limit = 3;

        // Tin mới nhất
        const latest = await TinTuc.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            attributes: [
                'id',
                'tieuDe',
                'slug',
                'tomTat',
                'ngayDang'
            ],
            order: [
                ['ngayDang', 'DESC']
            ],
            limit
        });

        // Tin nổi bật (xem nhiều)
        const popular = await TinTuc.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            attributes: [
                'id',
                'tieuDe',
                'slug',
                'hinhAnh',
                'tomTat',
                'luotXem'
            ],
            order: [
                ['luotXem', 'DESC']
            ],
            limit
        });

        res.json({
            success: true,
            data: {
                latest,
                popular
            }
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: err.message
        });
    }
};