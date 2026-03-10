const express     = require('express');
const router      = express.Router();
const ctrl        = require('../../controllers/Comments');
const { xacThuc } = require('../../middleware/auth');

router.get   ('/:sanPhamId',  ctrl.layTheoSanPham);
router.post  ('/',            xacThuc, ctrl.them);
router.put   ('/:id',         xacThuc, ctrl.sua);
router.delete('/:id',         xacThuc, ctrl.xoa);

module.exports = router;