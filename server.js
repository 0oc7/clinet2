const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
// استيراد الملفات التي قمنا بإنشائها/إصلاحها
const { verifyToken, verifyAdminToken } = require('./middleware/auth');
const { rateLimit, validateInput, preventXSS, hideServerInfo } = require('./middleware/security');

const app = express();
const PORT = process.env.PORT || 3000;

// --- إعدادات الأمان و CORS ---
app.use(hideServerInfo);

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'https://otrojjah.vercel.app',
      'https://otrojjah-admin.vercel.app'
    ];
    if (!origin || allowedOrigins.includes(origin) || (origin && origin.endsWith('.vercel.app'))) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// --- 1. مسارات الـ API (يجب أن تأتي أولاً) ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/users', require('./routes/users'));
app.use('/api/upload', require('./routes/upload'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

// --- 2. تقديم ملفات لوحة التحكم (Admin) ---
const adminPath = path.join(__dirname, '../admin');
app.use('/admin', express.static(adminPath));
// جعل /admin يفتح index.html الخاص بالأدمن
app.get('/admin', (req, res) => {
    res.sendFile(path.join(adminPath, 'index.html'));
});

// --- 3. تقديم ملفات المتجر (Client) ---
const clientPath = path.join(__dirname, '../client');
app.use(express.static(clientPath));

// --- 4. معالجة إعادة تحميل الصفحات (SPA Fallback) ---
// هذا يجعل أي مسار لا يتعرف عليه (وليس API أو Admin) يرجع إلى index.html الخاص بالمتجر
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/admin/')) {
    return res.status(404).send('Not found');
  }
  res.sendFile(path.join(clientPath, 'index.html'));
});

// --- تشغيل الخادم ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Store available at: http://localhost:3000`);
  console.log(`Admin panel available at: http://localhost:3000/admin`);

  // التحقق من اتصال قاعدة البيانات
  db.promise().query('SELECT 1')
    .then(([results]) => {
      console.log('✅ Database connection successful.');
    })
    .catch((err) => {
      console.error('❌ Database connection failed:', err.message);
      console.error('💡 Please ensure MySQL server is running and credentials in server/config/env.js are correct.');
    });
});

module.exports = app;