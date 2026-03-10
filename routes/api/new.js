const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/News');

router.get('/noi-bat', ctrl.noiBat);
router.get('/:slug', ctrl.chiTiet);
router.get('/', ctrl.danhSach);
router.get('/home', tintucController.tinChoHome);

module.exports = router;