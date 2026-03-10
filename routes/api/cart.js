const express     = require('express');
const router      = express.Router();
const ctrl        = require('../../controllers/Carts');
const { xacThuc } = require('../../middleware/auth');

router.use(xacThuc);

router.get   ('/',                  ctrl.layGioHang);
router.post  ('/',                  ctrl.them);
router.post  ('/ap-ma-giam-gia',    ctrl.apMaGiamGia);
router.put   ('/:id',               ctrl.capNhat);
router.delete('/',                  ctrl.xoaTatCa);
router.delete('/:id',               ctrl.xoa);

module.exports = router;