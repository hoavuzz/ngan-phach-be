// const { TinTuc, DanhMucTinTuc } = require('../../models');
// const { Op } = require('sequelize');
// const slugify = require('slugify');

// // ── GET /admin/tintuc ───────────────────────────────────────────
// exports.danhSach = async (req, res) => {
//   try {
//     const { trang = 1, gioiHan = 20, trangThai, danhMucId, tuKhoa } = req.query;
//     const where = {};
//     if (trangThai) where.trang_thai = trangThai;
//     if (danhMucId) where.danhMucId  = danhMucId;
//     if (tuKhoa)    where.tieuDe     = { [Op.like]: `%${tuKhoa}%` };

//     const { count, rows } = await TinTuc.findAndCountAll({
//       where,
//       include: [{ model: DanhMucTinTuc, attributes: ['id', 'tenDanhMuc'] }],
//       limit:  parseInt(gioiHan),
//       offset: (parseInt(trang) - 1) * parseInt(gioiHan),
//       order:  [['ngayDang', 'DESC']],
//     });
//     res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
//   } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
// };

// // ── GET /admin/tintuc/:id ───────────────────────────────────────
// exports.chiTiet = async (req, res) => {
//   try {
//     const tt = await TinTuc.findByPk(req.params.id);
//     if (!tt) return res.status(404).json({ message: 'Không tìm thấy' });
//     res.json(tt);
//   } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
// };

// // ── POST /admin/tintuc ──────────────────────────────────────────
// exports.tao = async (req, res) => {
//   try {
//     const { tieuDe, noiDung, danhMucId, trang_thai } = req.body;
//     if (!tieuDe || !noiDung) return res.status(400).json({ message: 'Thiếu tiêu đề hoặc nội dung' });

//     const slug = slugify(tieuDe, { lower: true, locale: 'vi', strict: true });
//     const tt = await TinTuc.create({ tieuDe, slug, noiDung, danhMucId, trang_thai: trang_thai || 'hien_thi' });
//     res.status(201).json({ message: 'Tạo thành công', id: tt.id });
//   } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
// };

// // ── PUT /admin/tintuc/:id ───────────────────────────────────────
// exports.capNhat = async (req, res) => {
//   try {
//     if (req.body.tieuDe)
//       req.body.slug = slugify(req.body.tieuDe, { lower: true, locale: 'vi', strict: true });
//     await TinTuc.update(req.body, { where: { id: req.params.id } });
//     res.json({ message: 'Cập nhật thành công' });
//   } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
// };

// // ── DELETE /admin/tintuc/:id ────────────────────────────────────
// exports.xoa = async (req, res) => {
//   try {
//     await TinTuc.update({ trang_thai: 'an' }, { where: { id: req.params.id } });
//     res.json({ message: 'Đã ẩn tin tức' });
//   } catch (err) { res.status(500).json({ message: 'Lỗi server', error: err.message }); }
// };