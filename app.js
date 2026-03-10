var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
const {
  sequelize
} = require('./models');

var app = express();

/* ================= MIDDLEWARE ================= */

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({
  extended: false
}));
app.use(cookieParser());

/* ================= STATIC ================= */

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* ================= CORS ================= */

app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

/* ================= SECURITY ================= */

const {
  apiLimiter
} = require('./middleware/rateLimit');
const checkBlacklist = require('./middleware/checkBlacklist');

app.use(apiLimiter);
app.use(checkBlacklist);

/* ================= ROUTES ================= */

var indexRouter = require('./routes/index');

var adminUsersRouter = require('./routes/admin/user');
var apiUsersRouter = require('./routes/api/user');

var adminProductsRouter = require('./routes/admin/product');
var apiProductsRouter = require('./routes/api/product');

var adminCategoriesRouter = require('./routes/admin/categorie');
var apiCategoriesRouter = require('./routes/api/categorie');
var newsCategoryRouter = require('./routes/api/newsCategory');

var bannersApiRouter = require('./routes/api/banner');
var adminBannersRouter = require('./routes/admin/banner');

var vouchersApiRouter = require('./routes/api/voucher');
var adminVouchersRouter = require('./routes/admin/voucher');

var apiThuongHieuRouter = require('./routes/api/brand');
var adminThuongHieuRouter = require('./routes/admin/Brand');

var apiGioHangRouter = require('./routes/api/cart');

var apiBinhLuanRouter = require('./routes/api/comment');
var adminBinhLuanRouter = require('./routes/admin/comment');

var apiDanhGiaRouter = require('./routes/api/danhgia');
var adminDanhGiaRouter = require('./routes/admin/danhgia');
var ordersRouter = require('./routes/orders');
var uploadRouter = require('./routes/upload');

const apiHomeRouter = require('./routes/api/home');

app.use('/', indexRouter);

app.use('/admin/users', adminUsersRouter);
app.use('/api/users', apiUsersRouter);

app.use('/admin/products', adminProductsRouter);
app.use('/api/products', apiProductsRouter);

app.use('/admin/categories', adminCategoriesRouter);
app.use('/api/categories', apiCategoriesRouter);
app.use('/api/danhmuc-tintuc', newsCategoryRouter);
app.use('/api/banners', bannersApiRouter);
app.use('/admin/banners', adminBannersRouter);

app.use('/api/vouchers', vouchersApiRouter);
app.use('/admin/vouchers', adminVouchersRouter);

app.use('/api/thuonghieu', apiThuongHieuRouter);
app.use('/admin/thuonghieu', adminThuongHieuRouter);

app.use('/api/giohang', apiGioHangRouter);

app.use('/api/binhluan', apiBinhLuanRouter);
app.use('/admin/binhluan', adminBinhLuanRouter);

app.use('/api/danhgia', apiDanhGiaRouter);
app.use('/admin/danhgia', adminDanhGiaRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/upload', uploadRouter);

app.use('/api/home', apiHomeRouter);

/* ================= DATABASE ================= */

sequelize.authenticate()
  .then(() => {
    console.log('✅ MySQL connected...');
    console.log('🚀 Server ready at http://localhost:3000');
  })
  .catch(err => console.log('❌ DB Error:', err));

/* ================= ERROR ================= */

app.use(function (req, res) {
  res.status(404).json({
    error: 'Not Found'
  });
});

app.use(function (err, req, res, next) {
  res.status(err.status || 500).json({
    error: err.message
  });
});

module.exports = app;