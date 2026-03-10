const {
    SanPham,
    SanPhamBienThe,
    DanhMucNhacCu,
    TinTuc, // nếu có model TinTuc thì uncomment
    SanPhamHinhAnh // thêm để lấy ảnh sản phẩm
} = require('../models');
const {
    Op,
    Sequelize
} = require('sequelize');

exports.getHomePage = async (req, res) => {
    try {
        const limitFeatured = 4;
        const limitNew = 4;
        const limitCategories = 4;
        const limitNews = 3;
        const limitRecommend = 10;

        // 1. Danh mục (lấy thêm hinhAnh nếu model có)
        const categories = await DanhMucNhacCu.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            attributes: ['id', 'tenDanhMuc', 'slug', 'moTa'],
            limit: limitCategories
        });

        // 2. Sản phẩm nổi bật (luotBan cao) + ảnh đại diện
        const featuredProducts = await SanPham.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            include: [{
                    model: SanPhamBienThe,
                    required: false,
                    attributes: ['giaBan', 'giaKhuyenMai', 'tonKho']
                },
                {
                    model: SanPhamHinhAnh,
                    as: 'sanpham_hinhanhs',
                    required: false,
                    attributes: ['duongDan'],
                    where: {
                        anhChinh: true
                    },
                    limit: 1,
                    order: [
                        ['thuTuHienThi', 'ASC']
                    ]
                }
            ],
            order: [
                ['luotBan', 'DESC']
            ],
            limit: limitFeatured
        });

        // Map thêm hinhAnhDauTien cho featured
        const featuredWithImages = featuredProducts.map(p => ({
            ...p.toJSON(),
            hinhAnhDauTien: p.sanpham_hinhanhs?. [0]?.duongDan || null
        }));

        // 3. Sản phẩm mới nhất + ảnh
        const newProducts = await SanPham.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            include: [{
                    model: SanPhamBienThe,
                    required: false,
                    attributes: ['giaBan', 'giaKhuyenMai', 'tonKho']
                },
                {
                    model: SanPhamHinhAnh,
                    as: 'sanpham_hinhanhs',
                    required: false,
                    attributes: ['duongDan'],
                    where: {
                        anhChinh: true
                    },
                    limit: 1,
                    order: [
                        ['thuTuHienThi', 'ASC']
                    ]
                }
            ],
            order: [
                ['ngayTao', 'DESC']
            ],
            limit: limitNew
        });

        const newWithImages = newProducts.map(p => ({
            ...p.toJSON(),
            hinhAnhDauTien: p.sanpham_hinhanhs?. [0]?.duongDan || null
        }));

        // 4. Gợi ý (random) + ảnh
        const recommend = await SanPham.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            include: [{
                    model: SanPhamBienThe,
                    required: false,
                    attributes: ['giaBan', 'giaKhuyenMai', 'tonKho']
                },
                {
                    model: SanPhamHinhAnh,
                    as: 'sanpham_hinhanhs',
                    required: false,
                    attributes: ['duongDan'],
                    where: {
                        anhChinh: true
                    },
                    limit: 1,
                    order: [
                        ['thuTuHienThi', 'ASC']
                    ]
                }
            ],
            order: Sequelize.literal('RAND()'),
            limit: limitRecommend
        });

        const recommendWithImages = recommend.map(p => ({
            ...p.toJSON(),
            hinhAnhDauTien: p.sanpham_hinhanhs?. [0]?.duongDan || null
        }));

        // 5. Tin tức mới nhất
        const news = await TinTuc.findAll({
            where: {
                trang_thai: 'hien_thi'
            },
            attributes: [
                'id',
                'tieuDe',
                'slug',
                'hinhAnh',
                'ngayDang',
                'luotXem',
                [Sequelize.fn('LEFT', Sequelize.col('noiDung'), 100), 'tomTat']
            ],
            order: [
                ['ngayDang', 'DESC']
            ],
            limit: limitNews
        });

        // 6. Đối tác / Nghệ nhân (tạm hardcode hoặc thêm model sau)
        const partners = [
            // { ten: 'Nghệ nhân A', hinhAnh: '/images/partner1.jpg', moTa: '...' },
            // ...
        ];

        res.json({
            success: true,
            data: {
                hero: {
                    title: "Nhạc Cụ Dân Tộc Việt Nam",
                    description: "Khám phá những nhạc cụ truyền thống được chế tác thủ công, giữ trọn tinh hoa âm nhạc dân tộc.",
                    buttonText: "Xem sản phẩm",
                    buttonLink: "/san-pham"
                },
                categories,
                recommend: recommendWithImages,
                newProducts: newWithImages,
                featuredProducts: featuredWithImages,
                news,
                partners // nếu có
            }
        });
    } catch (err) {
        console.error('Lỗi getHomePage:', err.stack);
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: err.message
        });
    }
};