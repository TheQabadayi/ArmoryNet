import React, { useState } from 'react';
import { apiRequest } from '../api/client';
import { LanguageSwitcher, useI18n } from '../i18n/I18nContext';
import BrandLogo from '../components/BrandLogo';
import { AlertBanner, Badge } from '../components/UI';

const QUICK_ROLES = [
  { username: 'AN20260001', role: 'SYS_GENERAL', tone: 'warn', titleKey: 'login.role.sysgen.title', descKey: 'login.role.sysgen.desc', person: 'GEN Kemal Yildirim' },
  { username: 'AN20260002', role: 'REGISTRAR',   tone: 'info', titleKey: 'login.role.reg.title',    descKey: 'login.role.reg.desc',    person: 'MAJ Selin Kaya' },
  { username: 'AN20260006', role: 'COMMANDER',   tone: 'green', titleKey: 'login.role.cmd.title',   descKey: 'login.role.cmd.desc',    person: 'COL Hakan Aydin · INF-01' },
  { username: 'AN20260004', role: 'DISPATCHER',  tone: 'gray', titleKey: 'login.role.dsp.title',    descKey: 'login.role.dsp.desc',    person: 'CPT Burak Celik' }
];

const EXTRA_ACCOUNTS = [
  { username: 'AN20260003', label: 'REGISTRAR · CPT Emre Demir' },
  { username: 'AN20260005', label: 'DISPATCHER · LT Merve Arslan' },
  { username: 'AN20260007', label: 'COMMANDER · LTC Tarik Ozturk (ARM-02)' },
  { username: 'AN20260008', label: 'COMMANDER · COL Defne Sahin (AIR-03)' }
];

export default function LoginPage({ onLoginSuccess }) {
  const { t } = useI18n();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [alert, setAlert] = useState(null);
  const [busyUser, setBusyUser] = useState('');

  async function doLogin(u, p) {
    setAlert(null);
    setBusyUser(u);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { username: u, password: p }
      });
      onLoginSuccess(data);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setBusyUser('');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    doLogin(username, password);
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-left">
          <div className="inline-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="brand-row">
                <BrandLogo size={38} />
                <span>ArmoryNet</span>
              </div>
              <div className="brand-sub">{t('login.subtitle')}</div>
            </div>
            <LanguageSwitcher />
          </div>

          <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
            {t('login.intro')}
          </p>

          <div>
            <div className="inline-row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <strong style={{ fontSize: '0.8rem', color: '#0f4c31', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {t('login.quickTitle')}
              </strong>
              <Badge tone="green">{t('login.directBadge')}</Badge>
            </div>

            <div className="demo-grid">
              {QUICK_ROLES.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  className="demo-btn"
                  disabled={Boolean(busyUser)}
                  onClick={() => doLogin(acc.username, 'ArmoryNet2026!')}
                >
                  <div className="inline-row" style={{ justifyContent: 'space-between', width: '100%' }}>
                    <span className="demo-role">
                      {busyUser === acc.username ? t('login.signingIn') : t(acc.titleKey)}
                    </span>
                    <Badge tone="green">{acc.username}</Badge>
                  </div>
                  <span className="demo-person">{acc.person}</span>
                  <span className="demo-user">{t(acc.descKey)}</span>
                </button>
              ))}
            </div>

            <div style={{ marginTop: 12 }}>
              <div className="muted" style={{ fontSize: '0.73rem', marginBottom: 6 }}>{t('login.otherAccounts')}</div>
              <div className="inline-row">
                {EXTRA_ACCOUNTS.map((e) => (
                  <button
                    key={e.username}
                    type="button"
                    className="btn btn-sm"
                    disabled={Boolean(busyUser)}
                    onClick={() => doLogin(e.username, 'ArmoryNet2026!')}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <Badge tone="green">{t('login.manualBadge')}</Badge>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '12px 0 6px' }}>{t('login.heading')}</h2>
          <p className="muted" style={{ marginBottom: 18 }}>
            {t('login.manualDesc')}
          </p>

          <AlertBanner alert={alert} onClose={() => setAlert(null)} />

          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label htmlFor="username">{t('login.serviceNumber')}</label>
              <input
                id="username"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="AN20260001"
                autoComplete="username"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label htmlFor="password">{t('login.password')}</label>
              <input
                id="password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="ArmoryNet2026!"
                autoComplete="current-password"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px' }} disabled={Boolean(busyUser)}>
              {busyUser ? t('login.signingIn') : t('login.submit')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
