const {
    SanPham, SanPhamBienThe, SanPhamHinhAnh,
    DanhMucNhacCu, ThuongHieu,
    ThuocTinhBienThe, SanPhamGiaTriThuocTinh,
  } = require('../../models');
  const { Op } = require('sequelize');
  const slugify = require('slugify');
  
  // ── GET /admin/products ─────────────────────────────────────────
  exports.danhSach = async (req, res) => {
    try {
      const { trang = 1, gioiHan = 20, tuKhoa, danhMucId, thuongHieuId, trangThai } = req.query;
      const where = {};
      if (tuKhoa)       where.tenSanPham     = { [Op.like]: `%${tuKhoa}%` };
      if (danhMucId)    where.danhMucId      = danhMucId;
      if (thuongHieuId) where.thuong_hieu_id = thuongHieuId;
      if (trangThai)    where.trang_thai     = trangThai;
  
      const { count, rows } = await SanPham.findAndCountAll({
        where,
        include: [
          { model: DanhMucNhacCu, attributes: ['id', 'tenDanhMuc'] },
          { model: ThuongHieu,    attributes: ['id', 'ten_thuong_hieu'] },
          { model: SanPhamHinhAnh, where: { anhChinh: true }, required: false, limit: 1 },
          { model: SanPhamBienThe, required: false, attributes: ['id', 'giaBan', 'giaKhuyenMai', 'tonKho', 'trangThai'] },
        ],
        limit:    parseInt(gioiHan),
        offset:   (parseInt(trang) - 1) * parseInt(gioiHan),
        order:    [['ngayTao', 'DESC']],
        distinct: true,
      });
  
      res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── GET /admin/products/:id ─────────────────────────────────────
  exports.chiTiet = async (req, res) => {
    try {
      const sp = await SanPham.findByPk(req.params.id, {
        include: [
          { model: DanhMucNhacCu },
          { model: ThuongHieu },
          { model: SanPhamHinhAnh, order: [['thuTuHienThi', 'ASC']] },
          {
            model: SanPhamBienThe,
            include: [{
              model: SanPhamGiaTriThuocTinh,
              through: { attributes: [] },
              include: [{ model: ThuocTinhBienThe, attributes: ['id', 'tenThuocTinh', 'tenHienThi'] }],
            }],
          },
        ],
      });
      if (!sp) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
      res.json(sp);
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── POST /admin/products ────────────────────────────────────────
  exports.tao = async (req, res) => {
    try {
      const {
        tenSanPham, moTaNgan, moTaChiTiet, danhMucId, thuong_hieu_id,
        nguonGoc, chatLieu, xuatXu, ngheNhan, giaThamKhao, videoDemo, trang_thai,
      } = req.body;
  
      if (!tenSanPham || !moTaChiTiet || !danhMucId)
        return res.status(400).json({ message: 'Thiếu tên, mô tả chi tiết hoặc danh mục' });
  
      const slug = slugify(tenSanPham, { lower: true, locale: 'vi', strict: true });
  
      const sp = await SanPham.create({
        tenSanPham, slug, moTaNgan, moTaChiTiet, danhMucId,
        thuong_hieu_id: thuong_hieu_id || null,
        nguonGoc, chatLieu, xuatXu, ngheNhan, giaThamKhao, videoDemo,
        trangThai:  'nhap',
        trang_thai: trang_thai || 'hien_thi',
      });
  
      res.status(201).json({ message: 'Tạo sản phẩm thành công', id: sp.id, slug: sp.slug });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── PUT /admin/products/:id ─────────────────────────────────────
  exports.capNhat = async (req, res) => {
    try {
      const fields = ['tenSanPham', 'moTaNgan', 'moTaChiTiet', 'danhMucId', 'thuong_hieu_id',
                      'nguonGoc', 'chatLieu', 'xuatXu', 'ngheNhan', 'giaThamKhao',
                      'videoDemo', 'trangThai', 'trang_thai'];
      const data = {};
      fields.forEach(f => { if (req.body[f] !== undefined) data[f] = req.body[f]; });
  
      if (data.tenSanPham)
        data.slug = slugify(data.tenSanPham, { lower: true, locale: 'vi', strict: true });
  
      await SanPham.update(data, { where: { id: req.params.id } });
      res.json({ message: 'Cập nhật thành công' });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── DELETE /admin/products/:id (ẩn sản phẩm) ───────────────────
  exports.xoa = async (req, res) => {
    try {
      await SanPham.update({ trang_thai: 'an' }, { where: { id: req.params.id } });
      res.json({ message: 'Đã ẩn sản phẩm' });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── POST /admin/products/:id/bien-the ──────────────────────────
  exports.taoBienThe = async (req, res) => {
    try {
      const { maBienThe, tenBienThe, giaBan, giaKhuyenMai, tonKho, SKU, trongLuong } = req.body;
      if (!maBienThe || !giaBan)
        return res.status(400).json({ message: 'Thiếu mã biến thể hoặc giá bán' });
  
      const bt = await SanPhamBienThe.create({
        sanPhamId: req.params.id,
        maBienThe, tenBienThe, giaBan, giaKhuyenMai, tonKho, SKU, trongLuong,
        trangThai: 'hien_thi',
      });
      res.status(201).json({ message: 'Tạo biến thể thành công', id: bt.id });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── PUT /admin/products/bien-the/:bienTheId ─────────────────────
  exports.capNhatBienThe = async (req, res) => {
    try {
      const fields = ['maBienThe', 'tenBienThe', 'giaBan', 'giaKhuyenMai', 'tonKho', 'SKU', 'trongLuong', 'trangThai'];
      const data = {};
      fields.forEach(f => { if (req.body[f] !== undefined) data[f] = req.body[f]; });
  
      await SanPhamBienThe.update(data, { where: { id: req.params.bienTheId } });
      res.json({ message: 'Cập nhật biến thể thành công' });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── POST /admin/products/:id/hinh-anh ──────────────────────────
  exports.themHinhAnh = async (req, res) => {
    try {
      const { duongDan, bienTheId, moTaAnh, anhChinh, thuTuHienThi } = req.body;
      if (!duongDan) return res.status(400).json({ message: 'Thiếu đường dẫn hình ảnh' });
  
      // Nếu đặt làm ảnh chính thì bỏ ảnh chính cũ
      if (anhChinh) {
        await SanPhamHinhAnh.update({ anhChinh: false }, { where: { sanPhamId: req.params.id } });
      }
  
      const anh = await SanPhamHinhAnh.create({
        sanPhamId:    req.params.id,
        bienTheId:    bienTheId || null,
        duongDan, moTaAnh,
        anhChinh:     anhChinh || false,
        thuTuHienThi: thuTuHienThi || 0,
      });
  
      res.status(201).json({ message: 'Thêm hình ảnh thành công', id: anh.id });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── DELETE /admin/products/hinh-anh/:hinhAnhId ─────────────────
  exports.xoaHinhAnh = async (req, res) => {
    try {
      await SanPhamHinhAnh.destroy({ where: { id: req.params.hinhAnhId } });
      res.json({ message: 'Đã xoá hình ảnh' });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };