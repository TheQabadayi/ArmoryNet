import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, CategoryBadge, Modal, PriorityBadge, StatusBadge } from '../components/UI';
import AssetInspectModal from '../components/AssetInspectModal';

export default function DispatchesPage({ user }) {
  const { t } = useI18n();
  const isDispatcher = user.role === 'DISPATCHER';
  const [dispatches, setDispatches] = useState([]);
  const [queue, setQueue] = useState({ assignedOrders: [], unassignedAllocations: [] });
  const [alert, setAlert] = useState(null);
  const [inspectItemId, setInspectItemId] = useState(null);
  const [planModal, setPlanModal] = useState(null);
  const [convoyCode, setConvoyCode] = useState('');
  const [assignedSoldiers, setAssignedSoldiers] = useState('20');
  const [plannedDeparture, setPlannedDeparture] = useState('2026-12-13T08:00');
  const [expectedArrival, setExpectedArrival] = useState('2026-12-13T16:00');

  async function loadAll() {
    try {
      const dRes = await apiRequest('/dispatches');
      setDispatches(dRes.dispatches || []);
      if (isDispatcher) {
        const qRes = await apiRequest('/dispatches/queue');
        setQueue(qRes);
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const dispatchPackages = Object.values(
    (queue.unassignedAllocations || []).reduce((acc, a) => {
      const key = `${a.TicketID}-${a.DepotID}`;
      if (!acc[key]) {
        acc[key] = {
          key,
          ticketId: a.TicketID,
          ticketNumber: a.TicketNumber,
          priority: a.Priority,
          soldierCount: a.SoldierCount,
          unitCode: a.UnitCode,
          unitName: a.UnitName,
          city: a.City,
          depotId: a.DepotID,
          depotCode: a.DepotCode,
          depotName: a.DepotName,
          depotType: a.DepotType,
          items: []
        };
      }
      acc[key].items.push(a);
      return acc;
    }, {})
  );

  function openPlanModal(pkg) {
    setPlanModal(pkg);
    setConvoyCode(`CNV-${pkg.unitCode}-${Math.floor(10 + Math.random() * 89)}`);
    setAssignedSoldiers(String(pkg.soldierCount || 15));
  }

  async function createDispatch(dispatchImmediately) {
    if (!planModal) return;
    setAlert(null);
    try {
      const res = await apiRequest('/dispatches', {
        method: 'POST',
        body: {
          ticketId: planModal.ticketId,
          originDepotId: planModal.depotId,
          convoyCode,
          assignedSoldiers: Number(assignedSoldiers),
          plannedDeparture: `${plannedDeparture}:00`,
          expectedArrival: `${expectedArrival}:00`,
          dispatchImmediately
        }
      });
      setAlert({
        type: 'success',
        message: dispatchImmediately
          ? t('dsp.msg.dispatchedNow', { num: res.dispatchNumber })
          : t('dsp.msg.planned', { num: res.dispatchNumber })
      });
      setPlanModal(null);
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function runAction(dispatchId, action, msg) {
    setAlert(null);
    try {
      await apiRequest(`/dispatches/${dispatchId}/${action}`, { method: 'POST', body: {} });
      setAlert({ type: 'success', message: msg });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {isDispatcher && (
        <div className="card">
          <div className="card-header">
            <h3>{t('dsp.queueTitle', { count: dispatchPackages.length })}</h3>
            <Badge tone="warn">{t('dsp.approvedBadge')}</Badge>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('dsp.col.ticketPrio')}</th>
                  <th>{t('dsp.col.destUnit')}</th>
                  <th>{t('dsp.col.originDepot')}</th>
                  <th>{t('tck.col.convoySoldiers')}</th>
                  <th>{t('dsp.col.cargo')}</th>
                  <th>{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {dispatchPackages.map((pkg) => (
                  <tr key={pkg.key}>
                    <td>
                      <strong>{pkg.ticketNumber}</strong>
                      <div style={{ marginTop: 4 }}><PriorityBadge priority={pkg.priority} /></div>
                    </td>
                    <td><strong>{pkg.unitCode}</strong> — {pkg.unitName}<div className="muted">{pkg.city}</div></td>
                    <td><strong>{pkg.depotCode}</strong> · {pkg.depotName}<div className="muted">{t(`depot.${pkg.depotType}`)}</div></td>
                    <td><Badge tone="info">{pkg.soldierCount} {t('common.soldiers')}</Badge></td>
                    <td>
                      {pkg.items.map((it) => (
                        <div key={it.AllocationID} className="inline-row" style={{ marginBottom: 5 }}>
                          <CategoryBadge category={it.Category} />
                          <strong>{it.Quantity} {it.UnitOfIssue}</strong> — {it.ItemName} (<code>{it.LotNumber}</code>)
                          <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(it.ItemID)}>
                            {t('common.inspect3d')}
                          </button>
                        </div>
                      ))}
                    </td>
                    <td>
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => openPlanModal(pkg)}>
                        {t('dsp.btn.prepare')}
                      </button>
                    </td>
                  </tr>
                ))}
                {!dispatchPackages.length && (
                  <tr><td colSpan="6" className="muted">{t('dsp.emptyQueue')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3>
            {isDispatcher
              ? t('dsp.listTitle.dispatcher', { count: dispatches.length })
              : t('dsp.listTitle.commander', { count: dispatches.length })}
          </h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('dsp.col.convoy')}</th>
                <th>{t('dash.col.ticketNo')}</th>
                <th>{t('dsp.col.route')}</th>
                <th>{t('dsp.col.soldiersCargo')}</th>
                <th>{t('common.status')}</th>
                <th>{t('dsp.col.timing')}</th>
                <th>{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {dispatches.map((d) => (
                <tr key={d.DispatchID}>
                  <td>
                    <strong>{d.DispatchNumber}</strong>
                    <div><code>{d.ConvoyCode}</code></div>
                  </td>
                  <td>
                    <strong>{d.TicketNumber}</strong>
                    <div><PriorityBadge priority={d.Priority} /></div>
                  </td>
                  <td>
                    <div>{d.OriginDepotCode} ({d.OriginDepotName})</div>
                    <div className="muted">→ {d.DestinationUnitCode} ({d.DestinationUnitName})</div>
                  </td>
                  <td>
                    <div><Badge tone="info">{d.AssignedSoldiers} {t('common.soldiers')}</Badge> · {Number(d.TotalWeightKg).toLocaleString()} kg</div>
                    <div className="inline-row" style={{ marginTop: 4 }}>
                      {(d.allocations || []).map((a) => (
                        <button
                          key={a.AllocationID}
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setInspectItemId(a.ItemID)}
                        >
                          {a.Quantity}× {a.ItemName} (3D)
                        </button>
                      ))}
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={d.Status} />
                    {d.ReceivedByName && <div className="muted">{d.ReceivedByName}</div>}
                  </td>
                  <td>
                    <div className="muted">{d.PlannedDeparture}</div>
                    {d.DispatchedAt && <div className="muted">{d.DispatchedAt}</div>}
                    {d.DeliveredAt && <div className="muted">{d.DeliveredAt}</div>}
                  </td>
                  <td>
                    <div className="inline-row">
                      {isDispatcher && d.Status === 'PLANNED' && (
                        <>
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => runAction(d.DispatchID, 'dispatch', t('dsp.msg.dispatched', { num: d.DispatchNumber }))}>
                            {t('dsp.btn.dispatch')}
                          </button>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => runAction(d.DispatchID, 'cancel', t('dsp.msg.cancelled', { num: d.DispatchNumber }))}>
                            {t('common.cancel')}
                          </button>
                        </>
                      )}
                      {isDispatcher && d.Status === 'DISPATCHED' && (
                        <button type="button" className="btn btn-sm btn-warn" onClick={() => runAction(d.DispatchID, 'transit', t('dsp.msg.transit', { num: d.DispatchNumber }))}>
                          {t('dsp.btn.transit')}
                        </button>
                      )}
                      {['DISPATCHED', 'IN_TRANSIT'].includes(d.Status) && (
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => runAction(d.DispatchID, 'deliver', t('dsp.msg.delivered', { num: d.DispatchNumber }))}>
                          {t('dsp.btn.deliver')}
                        </button>
                      )}
                      {isDispatcher && ['DISPATCHED', 'IN_TRANSIT'].includes(d.Status) && (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => runAction(d.DispatchID, 'recall', t('dsp.msg.recalled', { num: d.DispatchNumber }))}>
                          {t('dsp.btn.recall')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!dispatches.length && (
                <tr><td colSpan="7" className="muted">{t('dsp.emptyList')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(planModal)}
        title={planModal ? t('dsp.modalTitle', { ticket: planModal.ticketNumber, depot: planModal.depotCode }) : ''}
        onClose={() => setPlanModal(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setPlanModal(null)}>{t('common.close')}</button>
            <button type="button" className="btn btn-info" onClick={() => createDispatch(false)}>{t('dsp.btn.planOnly')}</button>
            <button type="button" className="btn btn-primary" onClick={() => createDispatch(true)}>{t('dsp.btn.createDispatch')}</button>
          </>
        }
      >
        {planModal && (
          <div className="form-grid">
            <div className="form-group">
              <label>{t('dsp.field.convoyCode')}</label>
              <input className="form-control" value={convoyCode} onChange={(e) => setConvoyCode(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>{t('dsp.field.soldiers')}</label>
              <input type="number" min="0" className="form-control" value={assignedSoldiers} onChange={(e) => setAssignedSoldiers(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>{t('dsp.field.departure')}</label>
              <input type="datetime-local" className="form-control" value={plannedDeparture} onChange={(e) => setPlannedDeparture(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>{t('dsp.field.eta')}</label>
              <input type="datetime-local" className="form-control" value={expectedArrival} onChange={(e) => setExpectedArrival(e.target.value)} required />
            </div>
          </div>
        )}
      </Modal>
      <AssetInspectModal itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
    </div>
  );
}
