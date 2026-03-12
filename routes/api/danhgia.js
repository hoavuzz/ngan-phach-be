const express     = require('express');
const router      = express.Router();
const ctrl        = require('../../controllers/Danhgias');
const { xacThuc } = require('../../middleware/auth');

router.get   ('/:bienTheId',  ctrl.layTheoBienThe);
router.post  ('/',            xacThuc, ctrl.them);
router.put   ('/:id',         xacThuc, ctrl.sua);
router.delete('/:id',         xacThuc, ctrl.xoa);

module.exports = router;