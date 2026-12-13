import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, CategoryBadge, PriorityBadge, StatusBadge } from '../components/UI';
import AssetInspectModal from '../components/AssetInspectModal';

export default function DashboardPage({ user, menu, onNavigate }) {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [inspectItemId, setInspectItemId] = useState(null);
  const [hangarTab, setHangarTab] = useState('ALL');
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    apiRequest('/monitoring/overview')
      .then(setData)
      .catch((err) => setAlert({ type: 'error', message: err.message }));
  }, []);

  if (!data) {
    return (
      <div>
        <AlertBanner alert={alert} onClose={() => setAlert(null)} />
        <div className="card"><div className="card-body">{t('dash.loading')}</div></div>
      </div>
    );
  }

  const { kpis, recentTickets, unitStrength, hangarAssets } = data;
  const visibleHangar = hangarTab === 'ALL'
    ? hangarAssets
    : hangarAssets.filter((h) => h.Category === hangarTab);

  function getNavLabel(item) {
    if (item.id === 'dispatches' && user?.role === 'COMMANDER') return t('nav.dispatches.commander');
    return t(`nav.${item.id}`);
  }

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      <div className="info-banner">
        <strong>{t('dash.profile')}:</strong> {user.rankCode} {user.fullName} ({user.serviceNumberMasked}) · {t('dash.role')}:{' '}
        <strong>{t(`role.${user.role}`)}</strong> · {t('common.unit')}: <strong>{user.unitCode} ({user.unitName})</strong>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card info">
          <div className="kpi-label">{t('dash.kpi.aircraft')}</div>
          <div className="kpi-value">{kpis.aircraftReady} / {kpis.aircraftTotal}</div>
          <div className="kpi-sub">{t('dash.kpi.aircraftSub')}</div>
        </div>
        <div className="kpi-card accent">
          <div className="kpi-label">{t('dash.kpi.tank')}</div>
          <div className="kpi-value">{kpis.tankReady} / {kpis.tankTotal}</div>
          <div className="kpi-sub">{t('dash.kpi.tankSub')}</div>
        </div>
        <div className="kpi-card danger">
          <div className="kpi-label">{t('dash.kpi.ammo')}</div>
          <div className="kpi-value">{kpis.ammoAvailable}</div>
          <div className="kpi-sub">{t('dash.kpi.ammoSub', { count: kpis.ammoOnHand })}</div>
        </div>
        <div className="kpi-card accent">
          <div className="kpi-label">{t('dash.kpi.soldiers')}</div>
          <div className="kpi-value">{kpis.registeredSoldiers}</div>
          <div className="kpi-sub">{t('dash.kpi.soldiersSub')}</div>
        </div>
        <div className="kpi-card warn">
          <div className="kpi-label">{t('dash.kpi.pending')}</div>
          <div className="kpi-value">{kpis.pendingTickets}</div>
          <div className="kpi-sub">{t('dash.kpi.pendingSub')}</div>
        </div>
        <div className="kpi-card info">
          <div className="kpi-label">{t('dash.kpi.convoys')}</div>
          <div className="kpi-value">{kpis.activeDispatches}</div>
          <div className="kpi-sub">{t('dash.kpi.convoysSub')}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>{t('dash.quickModules')}</h2>
          <Badge tone="green">{t(`role.${user.role}`)}</Badge>
        </div>
        <div className="card-body inline-row">
          {menu.filter((m) => m.path !== '/dashboard').map((item) => (
            <button
              key={item.id}
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate(item.path)}
            >
              {getNavLabel(item)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>{t('dash.recentTickets')}</h3>
            <Badge tone="info">{t('dash.records', { count: recentTickets.length })}</Badge>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('dash.col.ticketNo')}</th>
                  <th>{t('common.unit')}</th>
                  <th>{t('common.soldiers')}</th>
                  <th>{t('common.priority')}</th>
                  <th>{t('common.status')}</th>
                  <th>{t('common.dispatcher')}</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((tk) => (
                  <tr key={tk.TicketID}>
                    <td><strong>{tk.TicketNumber}</strong></td>
                    <td>{tk.UnitCode}</td>
                    <td>{tk.SoldierCount}</td>
                    <td><PriorityBadge priority={tk.Priority} /></td>
                    <td><StatusBadge status={tk.Status} /></td>
                    <td>{tk.AssignedDispatcherName || <span className="muted">{t('common.unassigned')}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>{t('dash.unitStrength')}</h3>
            <Badge tone="gray">{t('dash.unitsCount', { count: unitStrength.length })}</Badge>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('common.unit')}</th>
                  <th>{t('common.city')}</th>
                  <th>{t('common.commander')}</th>
                  <th>{t('dash.col.regSoldiers')}</th>
                </tr>
              </thead>
              <tbody>
                {unitStrength.map((u) => (
                  <tr key={u.UnitID}>
                    <td><strong>{u.UnitCode}</strong> — {u.UnitName}</td>
                    <td>{u.City}</td>
                    <td>{u.CommanderName || <span className="muted">{t('common.unassigned')}</span>}</td>
                    <td><Badge tone="green">{u.RegisteredSoldiers} / {u.AuthorizedStrength}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>{t('dash.hangarFleet', { count: hangarAssets.length })}</h3>
          <div className="inline-row">
            {['ALL', 'AIRCRAFT', 'TANK'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm ${hangarTab === cat ? 'btn-primary' : ''}`}
                onClick={() => setHangarTab(cat)}
              >
                {cat === 'ALL' ? `${t('common.all')} (38)` : cat === 'AIRCRAFT' ? 'AIRCRAFT (18)' : 'TANK (20)'}
              </button>
            ))}
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('dash.col.hangar')}</th>
                <th>{t('common.category')}</th>
                <th>{t('dash.col.model')}</th>
                <th>{t('dash.col.mfgSpeed')}</th>
                <th>{t('dash.col.readyUnits')}</th>
                <th>{t('dash.col.inspect3d')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleHangar.map((h) => (
                <tr key={`${h.DepotID}-${h.ItemID}`}>
                  <td><strong>{h.DepotCode}</strong></td>
                  <td><CategoryBadge category={h.Category} /></td>
                  <td>
                    <strong>{h.ItemName}</strong>
                    <div className="muted"><code>{h.ModelCode}</code> · {h.PrimaryArmament}</div>
                  </td>
                  <td>{h.Manufacturer} · {h.MaxSpeedKmh ? `${h.MaxSpeedKmh} km/h` : '-'}</td>
                  <td><Badge tone="green">{h.ReadyUnits} / {h.TotalUnits}</Badge></td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-info"
                      onClick={() => setInspectItemId(h.ItemID)}
                    >
                      {t('common.inspect3d')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AssetInspectModal itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
    </div>
  );
}
