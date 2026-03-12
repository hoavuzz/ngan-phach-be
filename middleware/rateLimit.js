const rateLimit = require('express-rate-limit');

// Giới hạn chung cho toàn bộ API
exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max:      200,             // tối đa 200 request / 15 phút
  message:  { message: 'Quá nhiều yêu cầu, vui lòng thử lại sau 15 phút' },
  standardHeaders: true,
  legacyHeaders:   false,
});

// Giới hạn riêng cho login - chặn brute force
exports.loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max:      10,              // tối đa 10 lần đăng nhập sai / 15 phút
  message:  { message: 'Quá nhiều lần đăng nhập thất bại, vui lòng thử lại sau 15 phút' },
  standardHeaders: true,
  legacyHeaders:   false,
});