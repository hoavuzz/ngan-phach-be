const { DanhMucTinTuc } = require('../models');

// GET /api/danhmuc-tintuc
exports.danhSach = async (req, res) => {
  try {

    const data = await DanhMucTinTuc.findAll({
      where: {
        trang_thai: 'hien_thi'
      },
      order: [['id', 'ASC']]
    });

    res.json(data);

  } catch (err) {

    res.status(500).json({
      message: 'Lỗi server',
      error: err.message
    });

  }
};