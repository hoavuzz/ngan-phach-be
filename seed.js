// seed.js – Lấy dữ liệu thật từ database ngan_phach
const { sequelize } = require('./models');
const { QueryTypes } = require('sequelize');

async function seed() {
  await sequelize.authenticate();
  console.log('✅ MySQL connected...');

  // ========== 1. ĐỌC DỮ LIỆU TỪ DB ==========

  const danhMucNhacCu = await sequelize.query(
    'SELECT * FROM danhmuc_nhaccu ORDER BY thuTuHienThi ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${danhMucNhacCu.length} danh mục nhạc cụ`);

  // const danhMucTinTuc = await sequelize.query(
  //   'SELECT * FROM danhmuc_tintuc',
  //   { type: QueryTypes.SELECT }
  // );
  // console.log(`📦 Đọc được ${danhMucTinTuc.length} danh mục tin tức`);

  const thuongHieu = await sequelize.query(
    'SELECT * FROM thuong_hieu ORDER BY thu_tu_hien_thi ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${thuongHieu.length} thương hiệu`);

  const sanPham = await sequelize.query(
    'SELECT * FROM sanpham ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${sanPham.length} sản phẩm`);

  const bienThe = await sequelize.query(
    'SELECT * FROM sanpham_bienthe ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${bienThe.length} biến thể sản phẩm`);

  const nguoiDung = await sequelize.query(
    'SELECT id, tenDangNhap, email, hoTen, soDienThoai, vaiTro, trangThai FROM nguoidung ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${nguoiDung.length} người dùng`);

  const donHang = await sequelize.query(
    'SELECT * FROM donhang ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${donHang.length} đơn hàng`);

  const chiTietDonHang = await sequelize.query(
    'SELECT * FROM donhang_chitiet ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${chiTietDonHang.length} chi tiết đơn hàng`);

  const banner = await sequelize.query(
    'SELECT * FROM banner ORDER BY thuTuHienThi ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${banner.length} banner`);

  const maGiamGia = await sequelize.query(
    'SELECT * FROM magiamgia ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${maGiamGia.length} mã giảm giá`);

  const hinhAnh = await sequelize.query(
    'SELECT * FROM sanpham_hinhanh ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${hinhAnh.length} hình ảnh sản phẩm`);

  const binhLuan = await sequelize.query(
    'SELECT * FROM sanpham_binhluan ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${binhLuan.length} bình luận`);

  const danhGia = await sequelize.query(
    'SELECT * FROM sanpham_danhgia ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${danhGia.length} đánh giá`);

  const gioHang = await sequelize.query(
    'SELECT * FROM giohang ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${gioHang.length} giỏ hàng`);

  const diaChiGiaoHang = await sequelize.query(
    'SELECT * FROM diachigiaohang ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${diaChiGiaoHang.length} địa chỉ giao hàng`);

  // const tinTuc = await sequelize.query(
  //   'SELECT * FROM tintuc ORDER BY id ASC',
  //   { type: QueryTypes.SELECT }
  // );
  // console.log(`📦 Đọc được ${tinTuc.length} tin tức`);

  const thuocTinh = await sequelize.query(
    'SELECT * FROM thuoctinhbienthe ORDER BY thuTuHienThi ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${thuocTinh.length} thuộc tính biến thể`);

  const giaTri = await sequelize.query(
    'SELECT * FROM sanpham_giatrithuoctinh ORDER BY id ASC',
    { type: QueryTypes.SELECT }
  );
  console.log(`📦 Đọc được ${giaTri.length} giá trị thuộc tính`);

  // ========== 2. IN THỐNG KÊ TỔNG QUAN ==========

  console.log('\n========================================');
  console.log('📊 THỐNG KÊ DỮ LIỆU DATABASE ngan_phach');
  console.log('========================================');
  console.log(`✅ Danh mục nhạc cụ  : ${danhMucNhacCu.length} records`);
  console.log(`✅ Danh mục tin tức  : ${danhMucTinTuc.length} records`);
  console.log(`✅ Thương hiệu       : ${thuongHieu.length} records`);
  console.log(`✅ Sản phẩm          : ${sanPham.length} records`);
  console.log(`✅ Biến thể SP       : ${bienThe.length} records`);
  // console.log(`✅ Hình ảnh SP       : ${hinhAnh.length} records`);
  console.log(`✅ Thuộc tính        : ${thuocTinh.length} records`);
  console.log(`✅ Giá trị thuộc tính: ${giaTri.length} records`);
  console.log(`✅ Người dùng        : ${nguoiDung.length} records`);
  console.log(`✅ Địa chỉ giao hàng : ${diaChiGiaoHang.length} records`);
  console.log(`✅ Đơn hàng          : ${donHang.length} records`);
  console.log(`✅ Chi tiết đơn hàng : ${chiTietDonHang.length} records`);
  console.log(`✅ Giỏ hàng          : ${gioHang.length} records`);
  console.log(`✅ Mã giảm giá       : ${maGiamGia.length} records`);
  console.log(`✅ Banner            : ${banner.length} records`);
  // console.log(`✅ Tin tức           : ${tinTuc.length} records`);
  console.log(`✅ Bình luận         : ${binhLuan.length} records`);
  console.log(`✅ Đánh giá          : ${danhGia.length} records`);
  console.log('========================================');
  console.log('🎉 SEED HOÀN TẤT! Đã đọc toàn bộ dữ liệu từ ngan_phach');
  console.log('🌐 TRUY CẬP: http://localhost:3000');

  // ========== 3. EXPORT DATA (tùy chọn dùng sau) ==========
  const seedData = {
    danhMucNhacCu,
    danhMucTinTuc,
    thuongHieu,
    sanPham,
    bienThe,
    hinhAnh,
    thuocTinh,
    giaTri,
    nguoiDung,
    diaChiGiaoHang,
    donHang,
    chiTietDonHang,
    gioHang,
    maGiamGia,
    banner,
    tinTuc,
    binhLuan,
    danhGia,
  };

  await sequelize.close();
  return seedData;
}

seed().catch(err => {
  console.error('❌ Lỗi seed:', err);
  process.exit(1);
});

module.exports = { seed };