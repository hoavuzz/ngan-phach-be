const cron        = require('node-cron');
const { MaGiamGia } = require('../models');
const { Op }      = require('sequelize');

// Chạy mỗi ngày lúc 00:00 - tự động tắt voucher hết hạn
exports.setupVoucherCron = () => {
  cron.schedule('0 0 * * *', async () => {
    try {
      const now = new Date();

      const soLuong = await MaGiamGia.update(
        { trangThai: 'het_han' },
        {
          where: {
            trangThai:  'hoat_dong',
            ngayHetHan: { [Op.lt]: now },
          },
        }
      );

      console.log(`✅ [Cron] Đã tắt ${soLuong[0]} mã giảm giá hết hạn lúc ${now.toLocaleString('vi-VN')}`);
    } catch (err) {
      console.error('❌ [Cron] Lỗi khi cập nhật voucher:', err.message);
    }
  }, {
    timezone: 'Asia/Ho_Chi_Minh',
  });

  console.log('✅ Voucher cron job đã được khởi động');
};