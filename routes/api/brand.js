const express = require('express');
const router  = express.Router();
const ctrl    = require('../../controllers/brands');

router.get('/:slug', ctrl.chiTiet);
router.get('/',      ctrl.danhSach);

module.exports = router;