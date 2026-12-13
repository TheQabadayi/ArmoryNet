import React, { useEffect, useState } from 'react';
import { apiRequest } from './api/client';
import { LanguageSwitcher, useI18n } from './i18n/I18nContext';
import BrandLogo from './components/BrandLogo';
import { Badge } from './components/UI';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import SoldiersPage from './pages/SoldiersPage';
import TicketsPage from './pages/TicketsPage';
import ApprovalsPage from './pages/ApprovalsPage';
import CommandersPage from './pages/CommandersPage';
import DispatchesPage from './pages/DispatchesPage';
import MonitoringPage from './pages/MonitoringPage';

const MENU_GROUP_BY_ID = {
  dashboard: 'nav.group.overview',
  inventory: 'nav.group.inventory',
  soldiers: 'nav.group.personnel',
  tickets: 'nav.group.tickets',
  approvals: 'nav.group.command',
  commanders: 'nav.group.command',
  dispatches: 'nav.group.dispatch',
  monitoring: 'nav.group.monitoring'
};

export default function App() {
  const { t } = useI18n();
  const [user, setUser] = useState(null);
  const [menu, setMenu] = useState([]);
  const [route, setRoute] = useState('/dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/auth/me')
      .then((data) => {
        setUser(data.user);
        setMenu(data.menu || []);
      })
      .catch(() => {
        setUser(null);
        setMenu([]);
      })
      .finally(() => setLoading(false));
  }, []);

  function handleLoginSuccess(data) {
    setUser(data.user);
    setMenu(data.menu || []);
    setRoute('/dashboard');
  }

  async function handleLogout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore error and reset session state
    }
    setUser(null);
    setMenu([]);
    window.location.href = '/';
  }

  function getNavLabel(item) {
    if (item.id === 'dispatches' && user?.role === 'COMMANDER') {
      return t('nav.dispatches.commander');
    }
    return t(`nav.${item.id}`);
  }

  if (loading) {
    return (
      <div style={{ padding: 64, textAlign: 'center', color: '#0f4c31', fontWeight: 600 }}>
        {t('app.loading')}
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const allowedPaths = new Set(menu.map((m) => m.path));
  const activeRoute = allowedPaths.has(route) ? route : '/dashboard';
  const activeMenuItem = menu.find((m) => m.path === activeRoute);

  const groupedMenu = menu.reduce((acc, item) => {
    const groupKey = MENU_GROUP_BY_ID[item.id] || 'nav.group.overview';
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(item);
    return acc;
  }, {});

  function renderPage() {
    switch (activeRoute) {
      case '/inventory':
        return <InventoryPage user={user} />;
      case '/soldiers':
        return <SoldiersPage user={user} />;
      case '/tickets':
        return <TicketsPage user={user} />;
      case '/approvals':
        return <ApprovalsPage user={user} />;
      case '/commanders':
        return <CommandersPage user={user} />;
      case '/dispatches':
        return <DispatchesPage user={user} />;
      case '/monitoring':
        return <MonitoringPage user={user} />;
      default:
        return <DashboardPage user={user} menu={menu} onNavigate={setRoute} />;
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-row">
            <BrandLogo size={36} inverted />
            <span>ArmoryNet</span>
          </div>
          <div className="brand-sub">{t('app.subtitle')}</div>
        </div>

        <nav className="sidebar-nav">
          {Object.entries(groupedMenu).map(([groupKey, items]) => (
            <div key={groupKey}>
              <div className="nav-group">{t(groupKey)}</div>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${activeRoute === item.path ? 'active' : ''}`}
                  onClick={() => setRoute(item.path)}
                >
                  <span>{getNavLabel(item)}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-name">{user.rankCode} {user.fullName}</div>
          <div className="user-meta">
            {t(`role.${user.role}`)} · {user.unitCode} · {user.serviceNumberMasked}
          </div>
          <button type="button" className="btn btn-logout" onClick={handleLogout}>
            {t('app.signOut')}
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <h1>{activeMenuItem ? getNavLabel(activeMenuItem) : 'ArmoryNet'}</h1>
          <div className="topbar-badges">
            <LanguageSwitcher />
            <Badge tone="green">{t(`role.${user.role}`)}</Badge>
            <Badge tone="info">{user.clearanceLevel}</Badge>
            <Badge tone="gray">{user.unitCode} — {user.unitName}</Badge>
          </div>
        </header>

        <main className="content">{renderPage()}</main>
      </div>
    </div>
  );
}
