import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, CategoryBadge, Modal, PriorityBadge, StatusBadge } from '../components/UI';
import AssetInspectModal from '../components/AssetInspectModal';

export default function TicketsPage({ user }) {
  const { t } = useI18n();
  const [tickets, setTickets] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [alert, setAlert] = useState(null);
  const [detail, setDetail] = useState(null);
  const [inspectItemId, setInspectItemId] = useState(null);

  const [soldierCount, setSoldierCount] = useState('25');
  const [priority, setPriority] = useState('URGENT');
  const [requiredByDate, setRequiredByDate] = useState('2026-12-28');
  const [justification, setJustification] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [lines, setLines] = useState([]);
  const [pickItemId, setPickItemId] = useState('');
  const [pickQty, setPickQty] = useState('1');

  async function loadAll() {
    try {
      const [tRes, iRes] = await Promise.all([
        apiRequest('/tickets'),
        apiRequest('/inventory/items')
      ]);
      setTickets(tRes.tickets || []);
      setCatalog(iRes.items || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const filteredCatalog = catFilter === 'ALL'
    ? catalog
    : catalog.filter((i) => i.Category === catFilter);

  function addLine() {
    const id = Number(pickItemId);
    const qty = Number(pickQty);
    if (!id || !Number.isInteger(qty) || qty <= 0) return;
    if (lines.some((l) => l.itemId === id)) {
      setAlert({ type: 'error', message: t('tck.msg.dupItem') });
      return;
    }
    const item = catalog.find((i) => i.ItemID === id);
    if (!item) return;
    setLines([...lines, { itemId: id, quantityRequested: qty, item }]);
    setPickItemId('');
    setPickQty('1');
    setAlert(null);
  }

  function removeLine(itemId) {
    setLines(lines.filter((l) => l.itemId !== itemId));
  }

  async function createTicket(submitNow) {
    setAlert(null);
    if (!lines.length) {
      setAlert({ type: 'error', message: t('tck.msg.emptyItems') });
      return;
    }
    try {
      const res = await apiRequest('/tickets', {
        method: 'POST',
        body: {
          soldierCount: Number(soldierCount),
          priority,
          requiredByDate,
          justification,
          items: lines.map((l) => ({ itemId: l.itemId, quantityRequested: l.quantityRequested })),
          submitNow
        }
      });
      setAlert({
        type: 'success',
        message: submitNow
          ? t('tck.msg.submitted', { num: res.ticketNumber })
          : t('tck.msg.draftSaved', { num: res.ticketNumber })
      });
      setLines([]);
      setJustification('');
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function openDetail(ticketId) {
    try {
      const res = await apiRequest(`/tickets/${ticketId}`);
      setDetail(res);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function handleSubmitDraft(ticketId) {
    setAlert(null);
    try {
      await apiRequest(`/tickets/${ticketId}/submit`, { method: 'POST' });
      setAlert({ type: 'success', message: t('tck.msg.draftSubmitted') });
      loadAll();
      if (detail && detail.ticket.TicketID === ticketId) openDetail(ticketId);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function handleCancel(ticketId) {
    setAlert(null);
    try {
      await apiRequest(`/tickets/${ticketId}/cancel`, { method: 'POST' });
      setAlert({ type: 'success', message: t('tck.msg.cancelled') });
      loadAll();
      setDetail(null);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      <div className="card">
        <div className="card-header">
          <h3>{t('tck.createTitle')}</h3>
          <Badge tone="green">{user.unitCode} — {user.unitName}</Badge>
        </div>
        <div className="card-body">
          <div className="form-grid" style={{ marginBottom: 16 }}>
            <div className="form-group">
              <label>{t('tck.field.soldierCount')}</label>
              <input type="number" min="0" className="form-control" value={soldierCount} onChange={(e) => setSoldierCount(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>{t('tck.field.priority')}</label>
              <select className="form-control" value={priority} onChange={(e) => setPriority(e.target.value)}>
                {['ROUTINE', 'PRIORITY', 'URGENT', 'EMERGENCY'].map((p) => (
                  <option key={p} value={p}>{t(`prio.${p}`)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>{t('tck.field.requiredDate')}</label>
              <input type="date" className="form-control" value={requiredByDate} onChange={(e) => setRequiredByDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>{t('tck.field.justification')}</label>
              <input className="form-control" value={justification} onChange={(e) => setJustification(e.target.value)} placeholder={t('tck.field.justifPlaceholder')} required />
            </div>
          </div>

          <div className="builder-panel">
            <div className="inline-row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <strong style={{ fontSize: '0.86rem' }}>{t('tck.pickHeader')}</strong>
              <div className="inline-row">
                {['ALL', 'AIRCRAFT', 'TANK', 'AMMUNITION'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`btn btn-sm ${catFilter === cat ? 'btn-primary' : ''}`}
                    onClick={() => { setCatFilter(cat); setPickItemId(''); }}
                  >
                    {cat === 'ALL' ? t('common.all') : cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="inline-row">
              <select className="form-control" style={{ flex: 2, minWidth: 260 }} value={pickItemId} onChange={(e) => setPickItemId(e.target.value)}>
                <option value="">{t('tck.pickPlaceholder')}</option>
                {filteredCatalog.map((i) => (
                  <option key={i.ItemID} value={i.ItemID}>
                    [{i.Category}] {i.ItemName} — {t('inv.col.available')}: {i.TotalAvailable} {i.UnitOfIssue}
                  </option>
                ))}
              </select>
              <input type="number" min="1" className="form-control" style={{ width: 110 }} value={pickQty} onChange={(e) => setPickQty(e.target.value)} />
              <button type="button" className="btn btn-info" onClick={addLine}>{t('tck.btn.addLine')}</button>
              {pickItemId && (
                <button type="button" className="btn" onClick={() => setInspectItemId(Number(pickItemId))}>
                  {t('common.inspect3d')}
                </button>
              )}
            </div>

            {lines.length > 0 && (
              <div className="table-wrap" style={{ marginTop: 12 }}>
                <table>
                  <thead>
                    <tr>
                      <th>{t('common.category')}</th>
                      <th>{t('dash.col.model')}</th>
                      <th>{t('tck.col.requested')}</th>
                      <th>{t('tck.col.availStock')}</th>
                      <th>{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((l) => (
                      <tr key={l.itemId}>
                        <td><CategoryBadge category={l.item.Category} /></td>
                        <td>{l.item.ItemName}</td>
                        <td><strong>{l.quantityRequested}</strong> {l.item.UnitOfIssue}</td>
                        <td>{l.item.TotalAvailable}</td>
                        <td>
                          <div className="inline-row">
                            <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(l.itemId)}>
                              {t('common.inspect3d')}
                            </button>
                            <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLine(l.itemId)}>
                              {t('tck.btn.remove')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="inline-row">
            <button type="button" className="btn btn-primary" onClick={() => createTicket(true)}>
              {t('tck.btn.submitNow')}
            </button>
            <button type="button" className="btn" onClick={() => createTicket(false)}>
              {t('tck.btn.saveDraft')}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>{t('tck.listTitle', { count: tickets.length })}</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('dash.col.ticketNo')}</th>
                <th>{t('tck.col.convoySoldiers')}</th>
                <th>{t('tck.col.items')}</th>
                <th>{t('common.priority')}</th>
                <th>{t('common.status')}</th>
                <th>{t('tck.col.approverDisp')}</th>
                <th>{t('tck.col.requiredDate')}</th>
                <th>{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((tk) => (
                <tr key={tk.TicketID}>
                  <td><strong>{tk.TicketNumber}</strong><div className="muted">{tk.Justification}</div></td>
                  <td><Badge tone="info">{tk.SoldierCount} {t('common.soldiers')}</Badge></td>
                  <td>{tk.LineCount} / {tk.TotalRequested}</td>
                  <td><PriorityBadge priority={tk.Priority} /></td>
                  <td>
                    <StatusBadge status={tk.Status} />
                    {tk.RejectionReason && <div className="muted" style={{ color: '#0f4c31', fontWeight: 600 }}>{tk.RejectionReason}</div>}
                  </td>
                  <td>
                    <div>{tk.ApprovedByName || <span className="muted">{t('status.PENDING')}</span>}</div>
                    {tk.AssignedDispatcherName && <div className="muted">{t('common.dispatcher')}: {tk.AssignedDispatcherName}</div>}
                  </td>
                  <td>{tk.RequiredByDate}</td>
                  <td>
                    <div className="inline-row">
                      <button type="button" className="btn btn-sm" onClick={() => openDetail(tk.TicketID)}>{t('common.detail')}</button>
                      {tk.Status === 'DRAFT' && (
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => handleSubmitDraft(tk.TicketID)}>
                          {t('tck.btn.submitDraft')}
                        </button>
                      )}
                      {['DRAFT', 'PENDING', 'APPROVED'].includes(tk.Status) && (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => handleCancel(tk.TicketID)}>
                          {t('common.cancel')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(detail)}
        title={detail ? t('tck.detailTitle', { num: detail.ticket.TicketNumber }) : ''}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div>
            <div className="inline-row" style={{ marginBottom: 12 }}>
              <StatusBadge status={detail.ticket.Status} />
              <PriorityBadge priority={detail.ticket.Priority} />
              <Badge tone="info">{detail.ticket.SoldierCount} {t('common.soldiers')}</Badge>
            </div>
            <p className="muted" style={{ marginBottom: 14 }}>{detail.ticket.Justification}</p>
            <h4 style={{ marginBottom: 8 }}>{t('tck.detailItems')}</h4>
            <div className="table-wrap" style={{ marginBottom: 14 }}>
              <table>
                <thead>
                  <tr>
                    <th>{t('common.category')}</th>
                    <th>{t('dash.col.model')}</th>
                    <th>{t('tck.col.requested')}</th>
                    <th>{t('tck.col.approved')}</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.items.map((i) => (
                    <tr key={i.TicketItemID}>
                      <td><CategoryBadge category={i.Category} /></td>
                      <td>
                        {i.ItemName}{' '}
                        <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(i.ItemID)}>
                          {t('common.inspect3d')}
                        </button>
                      </td>
                      <td>{i.QuantityRequested}</td>
                      <td>{i.QuantityApproved ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {detail.dispatches.length > 0 && (
              <>
                <h4 style={{ marginBottom: 8 }}>{t('tck.detailDispatches')}</h4>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>{t('dsp.col.convoy')}</th>
                        <th>{t('dsp.col.originDepot')}</th>
                        <th>{t('common.status')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.dispatches.map((d) => (
                        <tr key={d.DispatchID}>
                          <td>{d.DispatchNumber} (<code>{d.ConvoyCode}</code>)</td>
                          <td>{d.OriginDepotName}</td>
                          <td><StatusBadge status={d.Status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
      <AssetInspectModal itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
    </div>
  );
}
