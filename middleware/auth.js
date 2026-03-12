const jwt = require('jsonwebtoken');
const {
  NguoiDung
} = require('../models');
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret_key';

// Xác thực token
exports.xacThuc = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
      return res.status(401).json({
        message: 'Không có token, vui lòng đăng nhập'
      });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          message: 'Token đã hết hạn',
          code: 'TOKEN_EXPIRED'
        });
      }
      return res.status(403).json({
        message: 'Token không hợp lệ'
      });
    }

    // Kiểm tra user có tồn tại trong database không
    const user = await NguoiDung.findByPk(decoded.id, {
      attributes: {
        exclude: ['matKhau', 'refreshToken']
      }
    });

    if (!user) {
      return res.status(401).json({
        message: 'Người dùng không tồn tại'
      });
    }

    if (user.trangThai === 'khoa') {
      return res.status(403).json({
        message: 'Tài khoản đã bị khóa'
      });
    }

    // Gắn thông tin user đầy đủ vào request
    req.user = user;
    req.userId = user.id;
    req.userVaiTro = user.vaiTro;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      message: 'Lỗi xác thực',
      error: error.message
    });
  }
};

// Refresh token
exports.refreshToken = async (req, res) => {
  try {
    const {
      refreshToken
    } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: 'Không có refresh token'
      });
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    } catch {
      return res.status(403).json({
        message: 'Refresh token không hợp lệ hoặc đã hết hạn'
      });
    }

    // Kiểm tra user và refresh token trong database
    const user = await NguoiDung.findOne({
      where: {
        id: decoded.id,
        refreshToken: refreshToken
      }
    });

    if (!user) {
      return res.status(403).json({
        message: 'Refresh token không hợp lệ'
      });
    }

    // Tạo token mới
    const newAccessToken = jwt.sign({
        id: user.id,
        vaiTro: user.vaiTro
      },
      JWT_SECRET, {
        expiresIn: '1h'
      }
    );

    const newRefreshToken = jwt.sign({
        id: user.id,
        vaiTro: user.vaiTro
      },
      JWT_REFRESH_SECRET, {
        expiresIn: '7d'
      }
    );

    // Cập nhật refresh token mới vào database
    await user.update({
      refreshToken: newRefreshToken
    });

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });

  } catch (error) {
    res.status(500).json({
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// Kiểm tra token còn hạn không
exports.kiemTraToken = (req, res) => {
  res.json({
    valid: true,
    user: req.user
  });
};

// Chỉ cho phép admin
exports.quanTri = (req, res, next) => {
  if (req.user?.vaiTro !== 'quan_tri') {
    return res.status(403).json({
      message: 'Bạn không có quyền truy cập'
    });
  }
  next();
};

// Cho phép cả admin và nghệ nhân
exports.quanTriHoacNgheNhan = (req, res, next) => {
  if (!['quan_tri', 'nghe_nhan'].includes(req.user?.vaiTro)) {
    return res.status(403).json({
      message: 'Bạn không có quyền truy cập'
    });
  }
  next();
};

// Middleware xử lý token hết hạn và tự động refresh
exports.xacThucVoiRefresh = async (req, res, next) => {
  try {
    await exports.xacThuc(req, res, async (err) => {
      if (err) return next(err);

      // Nếu token hết hạn, client sẽ gửi refresh token để lấy token mới
      if (res.statusCode === 401 && res.locals.tokenExpired) {
        const refreshToken = req.headers['x-refresh-token'];

        if (refreshToken) {
          try {
            const refreshResult = await exports.refreshToken({
              body: {
                refreshToken
              }
            }, res);

            if (refreshResult) {
              // Gắn token mới vào header và thử lại request
              req.headers['authorization'] = `Bearer ${refreshResult.accessToken}`;
              return exports.xacThuc(req, res, next);
            }
          } catch (refreshError) {
            return res.status(401).json({
              message: 'Phiên đăng nhập hết hạn, vui lòng đăng nhập lại'
            });
          }
        }
      }

      next();
    });
  } catch (error) {
    next(error);
  }
};