const {
    DonHang, DonHangChiTiet, SanPhamBienThe,
    SanPham, SanPhamHinhAnh,
    NguoiDung, DiaChiGiaoHang, MaGiamGia,
  } = require('../../models');
  const { Op } = require('sequelize');
  
  // ── GET /admin/orders ───────────────────────────────────────────
  exports.danhSach = async (req, res) => {
    try {
      const {
        trang = 1, gioiHan = 20,
        trangThai, trangThaiThanhToan,
        tuNgay, denNgay,
        tuKhoa, // tìm theo mã đơn hoặc tên khách
      } = req.query;
  
      const where = {};
      if (trangThai)           where.trangThai           = trangThai;
      if (trangThaiThanhToan)  where.trangThaiThanhToan  = trangThaiThanhToan;
      if (tuNgay || denNgay) {
        where.ngayDatHang = {};
        if (tuNgay) where.ngayDatHang[Op.gte] = new Date(tuNgay);
        if (denNgay) where.ngayDatHang[Op.lte] = new Date(denNgay);
      }
      if (tuKhoa) where.maDonHang = { [Op.like]: `%${tuKhoa}%` };
  
      const { count, rows } = await DonHang.findAndCountAll({
        where,
        include: [{ model: NguoiDung, attributes: ['id', 'hoTen', 'email', 'soDienThoai'] }],
        limit:    parseInt(gioiHan),
        offset:   (parseInt(trang) - 1) * parseInt(gioiHan),
        order:    [['ngayDatHang', 'DESC']],
      });
  
      res.json({ total: count, trang: parseInt(trang), gioiHan: parseInt(gioiHan), data: rows });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── GET /admin/orders/:id ───────────────────────────────────────
  exports.chiTiet = async (req, res) => {
    try {
      const donHang = await DonHang.findByPk(req.params.id, {
        include: [
          { model: NguoiDung, attributes: ['id', 'hoTen', 'email', 'soDienThoai'] },
          { model: DiaChiGiaoHang },
          { model: MaGiamGia, required: false },
          {
            model: DonHangChiTiet,
            include: [{
              model:   SanPhamBienThe,
              include: [{ model: SanPham, include: [{ model: SanPhamHinhAnh, where: { anhChinh: true }, required: false, limit: 1 }] }],
            }],
          },
        ],
      });
      if (!donHang) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
      res.json(donHang);
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── PUT /admin/orders/:id/trang-thai ───────────────────────────
  exports.capNhatTrangThai = async (req, res) => {
    try {
      const { trangThai } = req.body;
      const dsTrangThaiHopLe = ['cho_xac_nhan', 'da_xac_nhan', 'dang_dong_goi', 'dang_giao', 'da_giao', 'da_huy', 'hoan_tra'];
      if (!dsTrangThaiHopLe.includes(trangThai))
        return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
  
      const donHang = await DonHang.findByPk(req.params.id);
      if (!donHang) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
  
      const data = { trangThai };
  
      // Tự động cập nhật thanh toán khi giao thành công
      if (trangThai === 'da_giao') data.trangThaiThanhToan = 'da_thanh_toan';
  
      // Hoàn kho nếu huỷ
      if (trangThai === 'da_huy' && donHang.trangThai !== 'da_huy') {
        const chiTiet = await DonHangChiTiet.findAll({ where: { donHangId: donHang.id } });
        for (const ct of chiTiet) {
          await SanPhamBienThe.increment('tonKho', { by: ct.soLuong, where: { id: ct.bienTheId } });
        }
      }
  
      await donHang.update(data);
      res.json({ message: 'Cập nhật trạng thái thành công' });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };
  
  // ── PUT /admin/orders/:id/thanh-toan ───────────────────────────
  exports.capNhatThanhToan = async (req, res) => {
    try {
      const { trangThaiThanhToan, maGiaoDich } = req.body;
      await DonHang.update(
        { trangThaiThanhToan, maGiaoDich: maGiaoDich || null },
        { where: { id: req.params.id } }
      );
      res.json({ message: 'Cập nhật thanh toán thành công' });
    } catch (err) {
      res.status(500).json({ message: 'Lỗi server', error: err.message });
    }
  };