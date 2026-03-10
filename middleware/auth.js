const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

// Xác thực token
exports.xacThuc = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>
  if (!token) return res.status(401).json({ message: 'Không có token, vui lòng đăng nhập' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
  }
};

// Chỉ cho phép admin
exports.quanTri = (req, res, next) => {
  if (req.user?.vaiTro !== 'quan_tri')
    return res.status(403).json({ message: 'Bạn không có quyền truy cập' });
  next();
};

// Cho phép cả admin và nghệ nhân
exports.quanTriHoacNgheNhan = (req, res, next) => {
  if (!['quan_tri', 'nghe_nhan'].includes(req.user?.vaiTro))
    return res.status(403).json({ message: 'Bạn không có quyền truy cập' });
  next();
};