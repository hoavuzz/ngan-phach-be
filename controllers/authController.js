const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

exports.xacThuc = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Không có token' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(403).json({ message: 'Token không hợp lệ hoặc hết hạn' }); }
};

exports.quanTri = (req, res, next) => {
  if (req.user?.vaiTro !== 'quan_tri')
    return res.status(403).json({ message: 'Không có quyền truy cập' });
  next();
};