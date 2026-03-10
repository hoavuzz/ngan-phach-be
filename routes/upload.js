const express                                    = require('express');
const router                                     = express.Router();
const upload                                     = require('../services/Upload');
const { checkType, handleUploadError }           = upload;
const { xacThuc }                                = require('../middleware/auth');

// POST /api/upload/:type
// type: products | banners | users | tintuc | thuonghieu | categories
router.post('/:type', xacThuc, checkType, upload.single('image'), handleUploadError, (req, res) => {
  try {
    const { file, params } = req;
    if (!file) return res.status(400).json({ success: false, message: 'Không có file được upload' });

    const url = `/uploads/${params.type}/${file.filename}`;
    return res.json({
      success:  true,
      url,
      filename: file.filename,
      size:     file.size,
      mimetype: file.mimetype,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server khi upload' });
  }
});

// POST /api/upload/:type/multiple - upload nhiều ảnh cùng lúc (tối đa 10)
router.post('/:type/multiple', xacThuc, checkType, upload.array('images', 10), handleUploadError, (req, res) => {
  try {
    const { files, params } = req;
    if (!files || files.length === 0)
      return res.status(400).json({ success: false, message: 'Không có file được upload' });

    const urls = files.map(file => ({
      url:      `/uploads/${params.type}/${file.filename}`,
      filename: file.filename,
      size:     file.size,
    }));

    return res.json({ success: true, files: urls });
  } catch (err) {
    console.error('Upload multiple error:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server khi upload' });
  }
});

// DELETE /api/upload - xoá file
router.delete('/', xacThuc, (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ success: false, message: 'Thiếu url' });

    const fs       = require('fs');
    const path     = require('path');
    const filePath = path.join(__dirname, '..', url); // /uploads/products/xxx.jpg

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return res.json({ success: true, message: 'Đã xoá file' });
    }
    return res.status(404).json({ success: false, message: 'Không tìm thấy file' });
  } catch (err) {
    console.error('Delete file error:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server khi xoá file' });
  }
});

module.exports = router;