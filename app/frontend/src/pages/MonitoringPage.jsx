import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, CategoryBadge, Modal, PriorityBadge, StatusBadge } from '../components/UI';
import AssetInspectModal from '../components/AssetInspectModal';

export default function MonitoringPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('TICKETS');
  const [data, setData] = useState(null);
  const [inspectItemId, setInspectItemId] = useState(null);
  const [alert, setAlert] = useState(null);
  const [logFilter, setLogFilter] = useState('ALL');
  const [dbErrorLogs, setDbErrorLogs] = useState([]);
  const [dbErrorStats, setDbErrorStats] = useState({ total: 0, count1062: 0, count1451: 0, countOther: 0 });
  const [refreshingLogs, setRefreshingLogs] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    apiRequest('/monitoring/audit')
      .then((res) => {
        setData(res);
        setDbErrorLogs(res.dbErrorLogs || []);
        setDbErrorStats(res.dbErrorStats || { total: 0, count1062: 0, count1451: 0, countOther: 0 });
      })
      .catch((err) => setAlert({ type: 'error', message: err.message }));
  }, []);

  async function refreshDbLogs(nextFilter = logFilter) {
    setRefreshingLogs(true);
    try {
      const res = await apiRequest(`/monitoring/db-errors?errno=${encodeURIComponent(nextFilter)}&limit=100`);
      setDbErrorLogs(res.logs || []);
      setDbErrorStats(res.stats || { total: 0, count1062: 0, count1451: 0, countOther: 0 });
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setRefreshingLogs(false);
    }
  }

  function handleFilterChange(nextFilter) {
    setLogFilter(nextFilter);
    refreshDbLogs(nextFilter);
  }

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
        <button
          type="button"
          className={`tab-btn ${tab === 'WINSTON_LOGS' ? 'active' : ''}`}
          onClick={() => {
            setTab('WINSTON_LOGS');
            refreshDbLogs(logFilter);
          }}
        >
          {t('mon.tab.winstonLogs', { count: dbErrorStats.total })}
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

      {tab === 'WINSTON_LOGS' && (
        <div className="card">
          <div className="card-header">
            <div className="log-toolbar">
              <h3>{t('mon.winstonTitle')}</h3>
              <div className="log-filters">
                <button
                  type="button"
                  className={`tab-btn ${logFilter === 'ALL' ? 'active' : ''}`}
                  onClick={() => handleFilterChange('ALL')}
                >
                  {t('mon.winstonFilter.all', { count: dbErrorStats.total })}
                </button>
                <button
                  type="button"
                  className={`tab-btn ${logFilter === '1062' ? 'active' : ''}`}
                  onClick={() => handleFilterChange('1062')}
                >
                  {t('mon.winstonFilter.1062', { count: dbErrorStats.count1062 })}
                </button>
                <button
                  type="button"
                  className={`tab-btn ${logFilter === '1451' ? 'active' : ''}`}
                  onClick={() => handleFilterChange('1451')}
                >
                  {t('mon.winstonFilter.1451', { count: dbErrorStats.count1451 })}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-info"
                  disabled={refreshingLogs}
                  onClick={() => refreshDbLogs(logFilter)}
                >
                  {refreshingLogs ? t('mon.winstonRefreshing') : t('mon.winstonRefresh')}
                </button>
              </div>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('mon.col.time')}</th>
                  <th>{t('mon.winstonCol.errno')}</th>
                  <th>{t('mon.winstonCol.constraint')}</th>
                  <th>{t('mon.winstonCol.request')}</th>
                  <th>{t('mon.col.actor')}</th>
                  <th>{t('mon.winstonCol.message')}</th>
                  <th>{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {dbErrorLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="muted">{t('mon.winstonEmpty')}</td>
                  </tr>
                ) : (
                  dbErrorLogs.map((entry) => (
                    <tr key={entry.id}>
                      <td className="muted">
                        {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : '-'}
                      </td>
                      <td>
                        <Badge tone={Number(entry.errno) === 1451 || Number(entry.errno) === 1217 ? 'danger' : Number(entry.errno) === 1062 ? 'warn' : 'danger'}>
                          {entry.errno || 'ERR'} · {entry.code || entry.category}
                        </Badge>
                      </td>
                      <td>
                        {entry.constraint ? <code>{entry.constraint}</code> : <span className="muted">—</span>}
                      </td>
                      <td>
                        {entry.request ? (
                          <code>{entry.request.method} {entry.request.path}</code>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
                        {entry.actor ? (
                          <div>
                            <strong>{entry.actor.rankCode} {entry.actor.fullName}</strong>
                            <div className="muted">
                              {entry.actor.role} · {entry.actor.unitCode} · {entry.actor.serviceNumberMasked}
                            </div>
                          </div>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>{entry.userMessage}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-info"
                          onClick={() => setSelectedLog(entry)}
                        >
                          {t('common.detail')}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selectedLog)}
        title={selectedLog ? t('mon.winstonModalTitle', { errno: selectedLog.errno || 'DB' }) : ''}
        onClose={() => setSelectedLog(null)}
      >
        {selectedLog && (
          <div>
            <div className="mil-fields-grid">
              <div className="mil-field">
                <span>{t('mon.winstonCol.errno')}</span>
                <strong>{selectedLog.errno || 'N/A'} ({selectedLog.code || '-'}) · SQLSTATE {selectedLog.sqlState || '-'}</strong>
              </div>
              <div className="mil-field">
                <span>{t('mon.winstonCol.constraint')}</span>
                <strong>{selectedLog.constraint || '—'}</strong>
              </div>
              <div className="mil-field">
                <span>{t('mon.winstonCol.request')}</span>
                <strong>{selectedLog.request ? `${selectedLog.request.method} ${selectedLog.request.path} (${selectedLog.request.ip || '-'})` : '—'}</strong>
              </div>
              <div className="mil-field">
                <span>{t('mon.col.actor')}</span>
                <strong>
                  {selectedLog.actor
                    ? `${selectedLog.actor.rankCode} ${selectedLog.actor.fullName} (${selectedLog.actor.role} · ${selectedLog.actor.serviceNumberMasked})`
                    : '—'}
                </strong>
              </div>
            </div>

            {selectedLog.sqlMessage && (
              <div className="log-detail-section">
                <div className="log-detail-label">{t('mon.winstonSqlMessage')}</div>
                <pre className="log-pre">{selectedLog.sqlMessage}</pre>
              </div>
            )}

            {selectedLog.stack && (
              <div className="log-detail-section">
                <div className="log-detail-label">{t('mon.winstonStack')}</div>
                <pre className="log-pre">{selectedLog.stack}</pre>
              </div>
            )}

            <div className="log-detail-section">
              <div className="log-detail-label">{t('mon.winstonJson')}</div>
              <pre className="log-pre">{JSON.stringify(selectedLog, null, 2)}</pre>
            </div>
          </div>
        )}
      </Modal>

      <AssetInspectModal itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
    </div>
  );
}
