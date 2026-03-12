const express              = require('express');
const router               = express.Router();
const ctrl                 = require('../../controllers/admin/News');
const { xacThuc, quanTri } = require('../../middleware/auth');

router.use(xacThuc, quanTri);

router.get   ('/',    ctrl.danhSach);
router.get   ('/:id', ctrl.chiTiet);
router.post  ('/',    ctrl.tao);
router.put   ('/:id', ctrl.capNhat);
router.delete('/:id', ctrl.xoa);

module.exports = router;