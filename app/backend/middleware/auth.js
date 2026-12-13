const authStore = require('../models/authStore');
const { untrackUserSession } = require('../config/security');

async function requireAuth(req, res, next) {
  if (!req.session || !req.session.auth) {
    return res.status(401).json({ error: 'Bu işlem için oturum açmanız gerekmektedir.' });
  }
  try {
    const { serviceNumber, label } = req.session.auth;
    const resolved = await authStore.resolvePersonnelContext(serviceNumber, label);
    if (!resolved || resolved.blocked) {
      const pid = req.session.auth.personnelId;
      untrackUserSession(pid, req.sessionID);
      req.session.destroy(() => {});
      return res.status(401).json({ error: 'Personel durumu artık aktif olmadığı için oturum sonlandırıldı.' });
    }
    req.user = resolved.user;
    next();
  } catch (err) {
    console.error('[AUTH ERROR]', err.message);
    return res.status(500).json({ error: 'Kimlik doğrulama kontrolü başarısız.' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Oturum açmanız gerekmektedir.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Yetkisiz erişim: Rolünüz bu işlem için yetkili değil.'
      });
    }
    next();
  };
}

module.exports = {
  requireAuth,
  requireRole
};
