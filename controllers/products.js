const {
  SanPham,
  SanPhamBienThe,
  DanhMucNhacCu,
  ThuongHieu,
  SanPhamBinhLuan,
  ThuocTinhBienThe,
  SanPhamGiaTriThuocTinh,
  NguoiDung,
  SanPhamHinhAnh
} = require('../models');

const {
  Op
} = require('sequelize');


// ── GET /api/products ─────────────────────────────
exports.danhSach = async (req, res) => {
  try {
    const {
      trang = 1,
        gioiHan = 12,
        tuKhoa,
        danhMucId,
        thuongHieuId
    } = req.query;

    const where = {
      trang_thai: 'hien_thi'
    };

    if (tuKhoa) {
      where.tenSanPham = {
        [Op.like]: `%${tuKhoa}%`
      };
    }

    if (danhMucId) {
      where.danhMucId = danhMucId;
    }

    if (thuongHieuId) {
      where.thuong_hieu_id = thuongHieuId;
    }

    const {
      count,
      rows
    } = await SanPham.findAndCountAll({
      where,
      include: [{
          model: DanhMucNhacCu,
          attributes: ['id', 'tenDanhMuc', 'slug']
        },
        {
          model: ThuongHieu,
          attributes: ['id', 'ten_thuong_hieu', 'slug']
        },
        {
          model: SanPhamBienThe,
          required: false,
          attributes: ['id', 'giaBan', 'giaKhuyenMai', 'tonKho']
        },
        {
          model: SanPhamHinhAnh,
          as: 'sanpham_hinhanhs', // ← dùng alias mặc định Sequelize tạo (số nhiều, lowercase)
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
      limit: parseInt(gioiHan),
      offset: (parseInt(trang) - 1) * parseInt(gioiHan),
      distinct: true
    });

    // Map để thêm trường hinhAnhDauTien
    const dataWithImages = rows.map(product => {
      // Dùng đúng alias mặc định (không dùng 'hinhAnhs')
      const hinhAnh = product.sanpham_hinhanhs?. [0]?.duongDan || null;

      return {
        ...product.toJSON(),
        hinhAnhDauTien: hinhAnh
      };
    });

    res.json({
      total: count,
      trang: parseInt(trang),
      gioiHan: parseInt(gioiHan),
      data: dataWithImages
    });

  } catch (err) {
    console.error('Lỗi trong danhSach:', err.stack); // log đầy đủ stack để debug dễ hơn
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};


// ── GET /api/products/noi-bat ─────────────────────
exports.noiBat = async (req, res) => {
  try {
    const data = await SanPham.findAll({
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
          as: 'sanpham_hinhanhs', // ← alias mặc định Sequelize tạo (số nhiều, lowercase)
          required: false,
          attributes: ['duongDan'],
          where: {
            anhChinh: true
          }, // ưu tiên ảnh chính
          limit: 1,
          order: [
            ['thuTuHienThi', 'ASC']
          ]
        }
      ],

      order: [
        ['luotBan', 'DESC']
      ],
      limit: 8
    });

    // Map để thêm trường hinhAnhDauTien
    const dataWithImages = data.map(product => {
      // Dùng đúng alias mặc định
      const hinhAnh = product.sanpham_hinhanhs?. [0]?.duongDan || null;

      return {
        ...product.toJSON(),
        hinhAnhDauTien: hinhAnh
      };
    });

    res.json(dataWithImages); // ← trả về kết quả đã có ảnh, bỏ res.json(data) cũ

  } catch (err) {
    console.error('Lỗi trong noiBat:', err.stack); // log đầy đủ để debug
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};



// ── GET /api/products/moi ────────────────────────
exports.moiNhat = async (req, res) => {
  try {
    const data = await SanPham.findAll({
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
          as: 'sanpham_hinhanhs', // ← alias mặc định Sequelize tạo (số nhiều, lowercase)
          required: false,
          attributes: ['duongDan'],
          where: {
            anhChinh: true
          }, // ưu tiên ảnh chính
          limit: 1,
          order: [
            ['thuTuHienThi', 'ASC']
          ]
        }
      ],

      order: [
        ['ngayTao', 'DESC']
      ],
      limit: 8
    });

    // Map để thêm trường hinhAnhDauTien
    const dataWithImages = data.map(product => {
      // Dùng đúng alias mặc định
      const hinhAnh = product.sanpham_hinhanhs?. [0]?.duongDan || null;

      return {
        ...product.toJSON(),
        hinhAnhDauTien: hinhAnh
      };
    });

    res.json(dataWithImages);

  } catch (err) {
    console.error('Lỗi trong moiNhat:', err.stack); // log đầy đủ để dễ debug
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};



// ── GET /api/products/:slug ─────────────────────
exports.chiTiet = async (req, res) => {
  try {
    const sp = await SanPham.findOne({
      where: {
        slug: req.params.slug,
        trang_thai: 'hien_thi'
      },

      include: [{
          model: DanhMucNhacCu
        },
        {
          model: ThuongHieu
        },
        {
          model: SanPhamBienThe,
          required: false,
          include: [{
            model: SanPhamGiaTriThuocTinh,
            through: {
              attributes: []
            },
            include: [{
              model: ThuocTinhBienThe,
              attributes: ['id', 'tenThuocTinh']
            }]
          }]
        },
        {
          model: SanPhamBinhLuan,
          where: {
            daDuyet: true,
            binhLuanChaId: null
          },
          required: false,
          include: [{
            model: NguoiDung,
            attributes: ['hoTen']
          }]
        },
        // INCLUDE TOÀN BỘ HÌNH ẢNH SẢN PHẨM (không limit)
        {
          model: SanPhamHinhAnh,
          as: 'sanpham_hinhanhs', // alias mặc định (số nhiều, lowercase)
          required: false,
          attributes: ['id', 'duongDan', 'moTaAnh', 'anhChinh', 'thuTuHienThi'],
          order: [
            ['anhChinh', 'DESC'], // ảnh chính lên đầu tiên
            ['thuTuHienThi', 'ASC'] // sau đó sắp xếp theo thứ tự hiển thị
          ]
        }
      ]
    });

    if (!sp) {
      return res.status(404).json({
        message: 'Không tìm thấy sản phẩm'
      });
    }

    await sp.increment('luotXem');

    // Chuyển sang JSON để dễ thêm trường tùy chỉnh
    const spJSON = sp.toJSON();

    // Optional: thêm trường hinhAnhDaiDien (ảnh chính hoặc ảnh đầu tiên) cho thumbnail
    if (spJSON.sanpham_hinhanhs && spJSON.sanpham_hinhanhs.length > 0) {
      const anhChinh = spJSON.sanpham_hinhanhs.find(anh => anh.anhChinh);
      spJSON.hinhAnhDaiDien = anhChinh ? anhChinh.duongDan : spJSON.sanpham_hinhanhs[0].duongDan;
    } else {
      spJSON.hinhAnhDaiDien = null;
    }

    // Optional: sắp xếp lại mảng ảnh nếu cần (đã order trong query rồi, nhưng an toàn)
    if (spJSON.sanpham_hinhanhs) {
      spJSON.sanpham_hinhanhs.sort((a, b) => {
        if (a.anhChinh !== b.anhChinh) return b.anhChinh - a.anhChinh; // ảnh chính trước
        return a.thuTuHienThi - b.thuTuHienThi;
      });
    }

    res.json(spJSON);

  } catch (err) {
    console.error('Lỗi trong chiTiet:', err.stack);
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};



// ── GET /api/products/:slug/lien-quan ───────────
exports.lienQuan = async (req, res) => {
  try {
    const sp = await SanPham.findOne({
      where: {
        slug: req.params.slug
      }
    });

    if (!sp) {
      return res.status(404).json({
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const data = await SanPham.findAll({
      where: {
        danhMucId: sp.danhMucId,
        id: {
          [Op.ne]: sp.id
        },
        trang_thai: 'hien_thi'
      },

      include: [{
          model: SanPhamBienThe,
          required: false,
          attributes: ['giaBan', 'giaKhuyenMai', 'tonKho']
        },
        {
          model: SanPhamHinhAnh,
          as: 'sanpham_hinhanhs', // alias mặc định Sequelize
          required: false,
          attributes: ['duongDan'],
          where: {
            anhChinh: true
          }, // ưu tiên ảnh chính
          limit: 1,
          order: [
            ['thuTuHienThi', 'ASC']
          ]
        }
      ],

      order: [
        ['luotBan', 'DESC']
      ],
      limit: 8
    });

    // Map để thêm trường hinhAnhDauTien
    const dataWithImages = data.map(product => {
      const hinhAnh = product.sanpham_hinhanhs?. [0]?.duongDan || null;

      return {
        ...product.toJSON(),
        hinhAnhDauTien: hinhAnh
      };
    });

    res.json(dataWithImages);

  } catch (err) {
    console.error('Lỗi trong lienQuan:', err.stack);
    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });
  }
};