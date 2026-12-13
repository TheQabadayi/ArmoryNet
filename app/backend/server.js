const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const session = require('express-session');

const {
  getSessionSecret,
  methodAllowList,
  securityHeaders,
  strictCors,
  createRateLimiter,
  USE_SECURE_COOKIES,
  SESSION_COOKIE_NAME
} = require('./config/security');
const authStore = require('./models/authStore');
const { logger } = require('./config/logger');
const db = require('./config/db');

const authRoutes = require('./routes/auth');
const inventoryRoutes = require('./routes/inventory');
const soldierRoutes = require('./routes/soldiers');
const commandRoutes = require('./routes/command');
const ticketRoutes = require('./routes/tickets');
const dispatchRoutes = require('./routes/dispatches');
const monitoringRoutes = require('./routes/monitoring');
const docsRoutes = require('./routes/docs');

const app = express();
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 2345);

authStore.ensureCredentialsStore();

app.disable('x-powered-by');
app.use(methodAllowList);
app.use(securityHeaders);
app.use(strictCors);
app.use(express.json({ limit: '256kb' }));

// TODO(security): Behind HTTPS/TLS in production, set COOKIE_SECURE=true and trust proxy=1 for __Host- & Secure cookies.
if (USE_SECURE_COOKIES) {
  app.set('trust proxy', 1);
}

app.use(
  session({
    name: SESSION_COOKIE_NAME,
    secret: getSessionSecret(),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: USE_SECURE_COOKIES,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 2,
      path: '/'
    }
  })
);

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 300,
  message: 'API rate limit exceeded. Please try again shortly.'
});
app.use('/api', apiLimiter);
// TODO(security): CSRF synchronizer token middleware disabled per explicit user request; SameSite=Lax cookies and strict CORS allow-list remain active. Re-enable csrfProtection before public internet deployment.

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ArmoryNet API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/soldiers', soldierRoutes);
app.use('/api/command', commandRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/dispatches', dispatchRoutes);
app.use('/api/monitoring', monitoringRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API uç noktası bulunamadı.' });
});

app.use(docsRoutes);

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(
    express.static(frontendDist, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      }
    })
  );
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  if (err && (err.errno === 1062 || err.errno === 1451 || err.errno === 1217 || err.sqlState)) {
    return db.handleDbError(err, req, res);
  }
  logger.error('Unhandled Express server error', {
    message: err && err.message ? err.message : 'Unknown error',
    method: req ? req.method : null,
    path: req ? String(`${req.baseUrl || ''}${req.path || ''}`).split('?')[0] : null,
    stack: err && err.stack ? err.stack : null
  });
  res.status(500).json({ error: 'Sunucu içi hata oluştu.' });
});

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`[ArmoryNet API] Listening on http://${HOST}:${PORT}`);
  });
}

module.exports = app;
