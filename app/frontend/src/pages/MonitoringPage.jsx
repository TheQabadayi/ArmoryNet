import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, CategoryBadge, PriorityBadge, StatusBadge } from '../components/UI';
import AssetInspectModal from '../components/AssetInspectModal';

export default function MonitoringPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('TICKETS');
  const [data, setData] = useState(null);
  const [inspectItemId, setInspectItemId] = useState(null);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    apiRequest('/monitoring/audit')
      .then(setData)
      .catch((err) => setAlert({ type: 'error', message: err.message }));
  }, []);

  if (!data) {
    return (
      <div>
        <AlertBanner alert={alert} onClose={() => setAlert(null)} />
        <div className="card"><div className="card-body">{t('mon.loading')}</div></div>
      </div>
    );
  }

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'TICKETS' ? 'active' : ''}`} onClick={() => setTab('TICKETS')}>
          {t('mon.tab.tickets', { count: data.tickets.length })}
        </button>
        <button type="button" className={`tab-btn ${tab === 'HANGAR' ? 'active' : ''}`} onClick={() => setTab('HANGAR')}>
          {t('mon.tab.hangar', { count: data.hangar.length })}
        </button>
        <button type="button" className={`tab-btn ${tab === 'AMMO' ? 'active' : ''}`} onClick={() => setTab('AMMO')}>
          {t('mon.tab.ammo', { count: data.ammunition.length })}
        </button>
        <button type="button" className={`tab-btn ${tab === 'TRACE' ? 'active' : ''}`} onClick={() => setTab('TRACE')}>
          {t('mon.tab.trace', { count: data.auditLog.length })}
        </button>
      </div>

      {tab === 'TICKETS' && (
        <div className="card">
          <div className="card-header">
            <h3>{t('mon.ticketsTitle')}</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('dash.col.ticketNo')}</th>
                  <th>{t('common.unit')}</th>
                  <th>{t('common.commander')}</th>
                  <th>{t('common.soldiers')}</th>
                  <th>{t('common.priority')}</th>
                  <th>{t('common.status')}</th>
                  <th>{t('common.dispatcher')}</th>
                  <th>{t('app.col.fulfillment')}</th>
                  <th>SLA</th>
                </tr>
              </thead>
              <tbody>
                {data.tickets.map((tk) => (
                  <tr key={tk.TicketID}>
                    <td><strong>{tk.TicketNumber}</strong></td>
                    <td>{tk.UnitCode}</td>
                    <td>{tk.CommanderName}</td>
                    <td>{tk.SoldierCount}</td>
                    <td><PriorityBadge priority={tk.Priority} /></td>
                    <td><StatusBadge status={tk.Status} /></td>
                    <td>{tk.AssignedDispatcherName || '-'}</td>
                    <td>{tk.FulfillmentPct}%</td>
                    <td>{tk.IsOverdue ? <Badge tone="danger">{t('common.overdue')}</Badge> : <Badge tone="green">{t('common.normal')}</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'HANGAR' && (
        <div className="card">
          <div className="card-header">
            <h3>{t('mon.hangarTitle')}</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('dash.col.hangar')}</th>
                  <th>{t('mon.col.location')}</th>
                  <th>{t('common.category')}</th>
                  <th>{t('dash.col.model')}</th>
                  <th>{t('mon.col.total')}</th>
                  <th>{t('mon.col.reserved')}</th>
                  <th>{t('mon.col.maint')}</th>
                  <th>{t('dash.col.readyUnits')}</th>
                  <th>{t('dash.col.inspect3d')}</th>
                </tr>
              </thead>
              <tbody>
                {data.hangar.map((h) => (
                  <tr key={`${h.DepotID}-${h.ItemID}`}>
                    <td><strong>{h.DepotCode}</strong> · {h.DepotName}</td>
                    <td>{h.Location}</td>
                    <td><CategoryBadge category={h.Category} /></td>
                    <td><strong>{h.ItemName}</strong><div className="muted"><code>{h.ModelCode}</code> · {h.Manufacturer}</div></td>
                    <td>{h.TotalUnits}</td>
                    <td>{h.ReservedUnits}</td>
                    <td>{h.MaintenanceUnits}</td>
                    <td><Badge tone="green">{h.ReadyUnits}</Badge></td>
                    <td>
                      <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(h.ItemID)}>
                        {t('common.inspect3d')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'AMMO' && (
        <div className="card">
          <div className="card-header">
            <h3>{t('mon.ammoTitle')}</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('inv.col.facility')}</th>
                  <th>{t('dash.col.model')}</th>
                  <th>{t('inv.col.lot')}</th>
                  <th>{t('mon.col.total')}</th>
                  <th>{t('mon.col.reserved')}</th>
                  <th>{t('inv.col.available')}</th>
                  <th>{t('inv.col.expiry')}</th>
                  <th>{t('common.status')}</th>
                  <th>{t('dash.col.inspect3d')}</th>
                </tr>
              </thead>
              <tbody>
                {data.ammunition.map((a) => (
                  <tr key={a.StockID}>
                    <td><strong>{a.DepotCode}</strong> · {a.DepotName}</td>
                    <td>{a.ItemName}</td>
                    <td><code>{a.LotNumber}</code></td>
                    <td>{a.QuantityOnHand}</td>
                    <td>{a.ReservedQuantity}</td>
                    <td><Badge tone={a.Available > 0 ? 'green' : 'gray'}>{a.Available}</Badge></td>
                    <td>{a.ExpiryDate || '-'} {a.DaysToExpiry !== null ? `(${a.DaysToExpiry} ${t('common.days')})` : ''}</td>
                    <td>
                      {a.IsQuarantined ? <Badge tone="danger">{t('common.quarantine')}</Badge> : a.IsExpired ? <Badge tone="danger">{t('common.expired')}</Badge> : <Badge tone="green">{t('common.ready')}</Badge>}
                    </td>
                    <td>
                      <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(a.ItemID)}>
                        {t('common.inspect3d')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'TRACE' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3>{t('mon.traceTitle')}</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('dash.col.ticketNo')}</th>
                    <th>{t('dash.col.model')}</th>
                    <th>{t('inv.col.lot')}</th>
                    <th>{t('dsp.col.convoy')}</th>
                    <th>{t('common.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.trace.map((r, idx) => (
                    <tr key={`${r.TicketNumber}-${idx}`}>
                      <td><strong>{r.TicketNumber}</strong><div className="muted">{r.UnitCode} ({r.SoldierCount} {t('common.soldiers')})</div></td>
                      <td><CategoryBadge category={r.Category} /> {r.ItemName} ({r.QuantityRequested})</td>
                      <td>{r.LotNumber || '-'}</td>
                      <td>{r.DispatchNumber ? `${r.DispatchNumber} (${r.ConvoyCode})` : '-'}</td>
                      <td><StatusBadge status={r.DispatchStatus || r.TicketStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>{t('mon.auditTitle')}</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('mon.col.time')}</th>
                    <th>{t('mon.col.entity')}</th>
                    <th>{t('mon.col.field')}</th>
                    <th>{t('mon.col.change')}</th>
                    <th>{t('mon.col.actor')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.auditLog.map((l) => (
                    <tr key={l.LogID}>
                      <td className="muted">{l.ChangedAt}</td>
                      <td>{l.EntityType} #{l.EntityID}</td>
                      <td><code>{l.FieldName}</code></td>
                      <td>{l.OldValue || '—'} → <strong>{l.NewValue || '—'}</strong></td>
                      <td>{l.ActorName || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      <AssetInspectModal itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
    </div>
  );
}
