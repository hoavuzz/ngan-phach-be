const { ThuongHieu } = require('../../models');
const { Op } = require('sequelize');
const slugify = require('slugify');

exports.danhSach = async (req, res) => {
  try {
    const data = await ThuongHieu.findAll({ order: [['thu_tu_hien_thi', 'ASC']] });
    res.json(data);
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

exports.tao = async (req, res) => {
  try {
    const { ten_thuong_hieu, mo_ta, logo, website, trang_thai, thu_tu_hien_thi } = req.body;
    if (!ten_thuong_hieu) return res.status(400).json({ message: 'Thiếu tên thương hiệu' });

    const slug = slugify(ten_thuong_hieu, { lower: true, locale: 'vi', strict: true });
    const th = await ThuongHieu.create({ ten_thuong_hieu, slug, mo_ta, logo, website, trang_thai: trang_thai || 'hien_thi', thu_tu_hien_thi: thu_tu_hien_thi || 0 });
    res.status(201).json({ message: 'Tạo thành công', id: th.id });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

exports.capNhat = async (req, res) => {
  try {
    if (req.body.ten_thuong_hieu)
      req.body.slug = slugify(req.body.ten_thuong_hieu, { lower: true, locale: 'vi', strict: true });
    await ThuongHieu.update(req.body, { where: { id: req.params.id } });
    res.json({ message: 'Cập nhật thành công' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};

exports.xoa = async (req, res) => {
  try {
    await ThuongHieu.update({ trang_thai: 'an' }, { where: { id: req.params.id } });
    res.json({ message: 'Đã ẩn thương hiệu' });
  } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
};