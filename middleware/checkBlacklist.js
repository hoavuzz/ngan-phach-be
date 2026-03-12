const jwt              = require('jsonwebtoken');
const { TokenBlacklist } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

// Kiểm tra token có bị blacklist không
// Chạy trước tất cả route - nếu token đã bị logout thì chặn
module.exports = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token      = authHeader && authHeader.split(' ')[1];

  // Không có token thì bỏ qua (để middleware xacThuc xử lý)
  if (!token) return next();

  try {
    // Kiểm tra trong bảng token_blacklist
    const blacklisted = await TokenBlacklist.findOne({ where: { token } });
    if (blacklisted) {
      return res.status(401).json({ message: 'Token đã bị vô hiệu hoá, vui lòng đăng nhập lại' });
    }
    next();
  } catch (err) {
    // Nếu lỗi DB thì vẫn cho đi qua, không chặn user
    next();
  }
};