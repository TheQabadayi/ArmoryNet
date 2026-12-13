const express = require('express');
const router = express.Router();
const authStore = require('../models/authStore');
const { requireAuth } = require('../middleware/auth');
const {
  createRateLimiter,
  USE_SECURE_COOKIES,
  SESSION_COOKIE_NAME,
  trackUserSession,
  untrackUserSession
} = require('../config/security');

const loginLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,
  message: 'Çok fazla giriş denemesi yapıldı. Lütfen 1 dakika bekleyin.'
});

function buildRoleMenu(user) {
  const menu = [
    { id: 'dashboard', path: '/dashboard', label: 'Komuta Paneli', group: 'Genel Bakış' }
  ];

  if (user.role === 'REGISTRAR') {
    menu.push(
      { id: 'inventory', path: '/inventory', label: 'Hangar & Mühimmat Envanteri', group: 'Envanter Yönetimi' },
      { id: 'soldiers', path: '/soldiers', label: 'Asker Kayıt Merkezi', group: 'Personel & Birlik' }
    );
  }

  if (user.role === 'COMMANDER') {
    menu.push(
      { id: 'tickets', path: '/tickets', label: 'Tedarik Talepleri (Ticket)', group: 'İkmal Talepleri' },
      { id: 'dispatches', path: '/dispatches', label: 'Gelen Konvoylar & Teslimat', group: 'Sevkiyat Takibi' },
      { id: 'inventory', path: '/inventory', label: '3D Hangar & Mühimmat', group: 'Envanter & Personel' },
      { id: 'soldiers', path: '/soldiers', label: 'Birlik Askerleri & Kimlikler', group: 'Envanter & Personel' }
    );
  }

  if (user.role === 'SYS_GENERAL') {
    menu.push(
      { id: 'approvals', path: '/approvals', label: 'Talep Onay & Atama', group: 'Üst Komutanlık' },
      { id: 'commanders', path: '/commanders', label: 'Komutan Kayıt & Birlikler', group: 'Üst Komutanlık' },
      { id: 'monitoring', path: '/monitoring', label: 'Merkezi İzleme (Monitoring)', group: 'İzleme & Denetim' },
      { id: 'inventory', path: '/inventory', label: '3D Hangar & Mühimmat', group: 'İzleme & Denetim' },
      { id: 'soldiers', path: '/soldiers', label: '420+ Asker Kimlik Arşivi', group: 'İzleme & Denetim' }
    );
  }

  if (user.role === 'DISPATCHER') {
    menu.push(
      { id: 'dispatches', path: '/dispatches', label: 'Dağıtım Listesi & Sevkiyat', group: 'Dağıtım Merkezi' },
      { id: 'inventory', path: '/inventory', label: '3D Hangar & Mühimmat', group: 'Envanter & Personel' },
      { id: 'soldiers', path: '/soldiers', label: 'Asker Listesi & Kimlikler', group: 'Envanter & Personel' }
    );
  }

  return menu;
}

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Sicil numarası ve parola zorunludur.' });
    }

    const result = await authStore.authenticate(username, password);
    if (!result.ok) {
      return res.status(401).json({ error: result.message });
    }

    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: 'Oturum başlatılamadı.' });
      }
      req.session.auth = {
        personnelId: result.user.personnelId,
        serviceNumber: result.serviceNumber,
        label: result.user.roleLabel
      };
      trackUserSession(result.user.personnelId, req.sessionID);

      req.session.save((saveErr) => {
        if (saveErr) {
          return res.status(500).json({ error: 'Oturum kaydedilemedi.' });
        }
        return res.json({
          user: result.user,
          menu: buildRoleMenu(result.user)
        });
      });
    });
  } catch (err) {
    console.error('[LOGIN ERROR]', err.message);
    return res.status(500).json({ error: 'Kimlik doğrulama servisi hatası.' });
  }
});

router.post('/logout', (req, res) => {
  const pid = req.session && req.session.auth ? req.session.auth.personnelId : null;
  const sid = req.sessionID;
  if (pid) untrackUserSession(pid, sid);

  const clearOpts = {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: USE_SECURE_COOKIES
  };

  if (!req.session) {
    res.clearCookie(SESSION_COOKIE_NAME, clearOpts);
    return res.json({ ok: true });
  }

  req.session.destroy(() => {
    res.clearCookie(SESSION_COOKIE_NAME, clearOpts);
    res.json({ ok: true });
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: req.user,
    menu: buildRoleMenu(req.user)
  });
});

module.exports = router;
