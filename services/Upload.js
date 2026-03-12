const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

// ── Danh sách type hợp lệ và thư mục tương ứng ─────────────────
const ALLOWED_TYPES = ['products', 'banners', 'users', 'tintuc', 'thuonghieu', 'categories'];

// ── Storage: lưu file vào uploads/{type}/ ───────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const type   = req.params.type || 'misc';
    const folder = path.join(__dirname, '..', 'uploads', type);

    // Tạo thư mục nếu chưa có
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    cb(null, folder);
  },

  filename: (req, file, cb) => {
    // Tên file: timestamp_tênGốc.ext  ví dụ: 1710000000000_guitar.jpg
    const ext      = path.extname(file.originalname).toLowerCase();
    const baseName = path.basename(file.originalname, ext)
                       .replace(/\s+/g, '-')        // thay space bằng -
                       .replace(/[^a-z0-9\-]/gi, '') // bỏ ký tự đặc biệt
                       .toLowerCase();
    const fileName = `${Date.now()}_${baseName}${ext}`;
    cb(null, fileName);
  },
});

// ── Lọc chỉ cho phép upload ảnh ─────────────────────────────────
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Chỉ được upload file ảnh (jpg, png, gif, webp)'), false);
  }
};

// ── Kiểm tra type hợp lệ ────────────────────────────────────────
const checkType = (req, res, next) => {
  const { type } = req.params;
  if (!ALLOWED_TYPES.includes(type)) {
    return res.status(400).json({ success: false, message: `Type không hợp lệ. Chỉ chấp nhận: ${ALLOWED_TYPES.join(', ')}` });
  }
  next();
};

// ── Tạo instance multer ──────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Tối đa 5MB
  },
});

// ── Error handler cho multer ─────────────────────────────────────
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE')
      return res.status(400).json({ success: false, message: 'File quá lớn, tối đa 5MB' });
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
};

module.exports         = upload;
module.exports.checkType          = checkType;
module.exports.handleUploadError  = handleUploadError;