const express              = require('express');
const router               = express.Router();
const ctrl                 = require('../../controllers/admin/Comments');
const { xacThuc, quanTri } = require('../../middleware/auth');

router.use(xacThuc, quanTri);

router.get   ('/',          ctrl.danhSach);          // ?daDuyet=false
router.put   ('/:id/duyet', ctrl.duyet);
router.delete('/:id',       ctrl.xoa);

module.exports = router;