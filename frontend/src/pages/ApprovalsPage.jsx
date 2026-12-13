import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, CategoryBadge, Modal, PriorityBadge, StatusBadge } from '../components/UI';
import AssetInspectModal from '../components/AssetInspectModal';

export default function ApprovalsPage() {
  const { t } = useI18n();
  const [tickets, setTickets] = useState([]);
  const [dispatchers, setDispatchers] = useState([]);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [selectedDispatcher, setSelectedDispatcher] = useState('');
  const [approvedQtys, setApprovedQtys] = useState({});
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [alert, setAlert] = useState(null);
  const [inspectItemId, setInspectItemId] = useState(null);
  const [busy, setBusy] = useState(false);

  async function loadAll() {
    try {
      const [tRes, dRes] = await Promise.all([
        apiRequest('/tickets'),
        apiRequest('/command/dispatchers')
      ]);
      setTickets(tRes.tickets || []);
      const dspList = dRes.dispatchers || [];
      setDispatchers(dspList);
      if (dspList.length && !selectedDispatcher) {
        setSelectedDispatcher(String(dspList[0].PersonnelID));
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function inspectTicket(ticketId) {
    setAlert(null);
    try {
      const res = await apiRequest(`/tickets/${ticketId}`);
      setSelectedDetail(res);
      const map = {};
      for (const item of res.items || []) {
        map[item.TicketItemID] = item.QuantityRequested;
      }
      setApprovedQtys(map);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function handleApprove() {
    if (!selectedDetail || !selectedDispatcher) return;
    setBusy(true);
    setAlert(null);
    try {
      const approvals = selectedDetail.items.map((item) => ({
        ticketItemId: item.TicketItemID,
        quantityApproved: Number(approvedQtys[item.TicketItemID] ?? item.QuantityRequested)
      }));
      await apiRequest(`/tickets/${selectedDetail.ticket.TicketID}/approve`, {
        method: 'POST',
        body: { dispatcherId: Number(selectedDispatcher), approvals }
      });
      setAlert({ type: 'success', message: t('app.msg.approved', { num: selectedDetail.ticket.TicketNumber }) });
      setSelectedDetail(null);
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleReject() {
    if (!rejectModal) return;
    setBusy(true);
    setAlert(null);
    try {
      await apiRequest(`/tickets/${rejectModal.TicketID}/reject`, {
        method: 'POST',
        body: { rejectionReason: rejectReason }
      });
      setAlert({ type: 'success', message: t('app.msg.rejected', { num: rejectModal.TicketNumber }) });
      setRejectModal(null);
      setRejectReason('');
      setSelectedDetail(null);
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  }

  const pendingTickets = tickets.filter((tk) => tk.Status === 'PENDING');
  const decidedTickets = tickets.filter((tk) => tk.Status !== 'PENDING');

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      <div className="card">
        <div className="card-header">
          <h3>{t('app.pendingTitle', { count: pendingTickets.length })}</h3>
          <Badge tone="warn">{t('app.queueBadge')}</Badge>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('dash.col.ticketNo')}</th>
                <th>{t('app.col.unitCmd')}</th>
                <th>{t('tck.col.convoySoldiers')}</th>
                <th>{t('common.priority')}</th>
                <th>{t('app.col.linesQty')}</th>
                <th>{t('tck.col.requiredDate')}</th>
                <th>{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {pendingTickets.map((tk) => (
                <tr key={tk.TicketID}>
                  <td>
                    <strong>{tk.TicketNumber}</strong>{' '}
                    {Boolean(tk.IsOverdue) && <Badge tone="danger">{t('common.overdue')}</Badge>}
                    <div className="muted">{tk.Justification}</div>
                  </td>
                  <td><strong>{tk.UnitCode}</strong> · {tk.CommanderName}</td>
                  <td><Badge tone="info">{tk.SoldierCount} {t('common.soldiers')}</Badge></td>
                  <td><PriorityBadge priority={tk.Priority} /></td>
                  <td>{tk.LineCount} / {tk.TotalRequested}</td>
                  <td>{tk.RequiredByDate}</td>
                  <td>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => inspectTicket(tk.TicketID)}>
                      {t('app.btn.review')}
                    </button>
                  </td>
                </tr>
              ))}
              {!pendingTickets.length && (
                <tr><td colSpan="7" className="muted">{t('app.emptyPending')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDetail && (
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <div className="card-header">
            <h3>{t('app.reviewTitle', { num: selectedDetail.ticket.TicketNumber, unit: selectedDetail.ticket.UnitCode })}</h3>
            <button type="button" className="btn btn-sm" onClick={() => setSelectedDetail(null)}>{t('common.close')}</button>
          </div>
          <div className="card-body">
            <div className="inline-row" style={{ marginBottom: 12 }}>
              <PriorityBadge priority={selectedDetail.ticket.Priority} />
              <Badge tone="info">{selectedDetail.ticket.SoldierCount} {t('common.soldiers')}</Badge>
              <Badge tone="gray">{t('common.commander')}: {selectedDetail.ticket.CommanderName}</Badge>
            </div>
            <p className="muted" style={{ marginBottom: 16 }}>{selectedDetail.ticket.Justification}</p>

            <h4 style={{ marginBottom: 8 }}>{t('app.reviewItems')}</h4>
            <div className="table-wrap" style={{ marginBottom: 16 }}>
              <table>
                <thead>
                  <tr>
                    <th>{t('common.category')}</th>
                    <th>{t('dash.col.model')}</th>
                    <th>{t('tck.col.requested')}</th>
                    <th>{t('app.col.approveQty')}</th>
                    <th>{t('app.col.totalAvail')}</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDetail.items.map((item) => {
                    const totalAvail = (selectedDetail.candidateLots || [])
                      .filter((l) => l.ItemID === item.ItemID && !l.IsQuarantined && !l.IsExpired)
                      .reduce((sum, l) => sum + Number(l.Available || 0), 0);
                    return (
                      <tr key={item.TicketItemID}>
                        <td><CategoryBadge category={item.Category} /></td>
                        <td>
                          <strong>{item.ItemName}</strong>{' '}
                          <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(item.ItemID)}>
                            {t('common.inspect3d')}
                          </button>
                        </td>
                        <td>{item.QuantityRequested} {item.UnitOfIssue}</td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max={item.QuantityRequested}
                            className="form-control"
                            style={{ width: 100 }}
                            value={approvedQtys[item.TicketItemID] ?? item.QuantityRequested}
                            onChange={(e) => setApprovedQtys({ ...approvedQtys, [item.TicketItemID]: e.target.value })}
                          />
                        </td>
                        <td>
                          <Badge tone={totalAvail >= item.QuantityRequested ? 'green' : 'danger'}>
                            {totalAvail} {item.UnitOfIssue}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="form-grid" style={{ alignItems: 'end', marginBottom: 14 }}>
              <div className="form-group">
                <label>{t('app.assignDispatcher')}</label>
                <select className="form-control" value={selectedDispatcher} onChange={(e) => setSelectedDispatcher(e.target.value)}>
                  {dispatchers.map((d) => (
                    <option key={d.PersonnelID} value={d.PersonnelID}>
                      {d.RankCode} {d.FirstName} {d.LastName} ({t('app.activeOrders', { count: d.ActiveAssignments })})
                    </option>
                  ))}
                </select>
              </div>
              <div className="inline-row">
                <button type="button" className="btn btn-primary" disabled={busy} onClick={handleApprove}>
                  {t('app.btn.approveAssign')}
                </button>
                <button type="button" className="btn btn-danger" disabled={busy} onClick={() => setRejectModal(selectedDetail.ticket)}>
                  {t('app.btn.reject')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3>{t('app.decidedTitle', { count: decidedTickets.length })}</h3>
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
                <th>{t('app.col.fulfillment')}</th>
              </tr>
            </thead>
            <tbody>
              {decidedTickets.map((tk) => (
                <tr key={tk.TicketID}>
                  <td><strong>{tk.TicketNumber}</strong></td>
                  <td>{tk.UnitCode} — {tk.UnitName}</td>
                  <td>{tk.SoldierCount}</td>
                  <td><PriorityBadge priority={tk.Priority} /></td>
                  <td><StatusBadge status={tk.Status} /></td>
                  <td>{tk.AssignedDispatcherName || '-'}</td>
                  <td>{tk.FulfillmentPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(rejectModal)}
        title={rejectModal ? t('app.rejectModalTitle', { num: rejectModal.TicketNumber }) : ''}
        onClose={() => setRejectModal(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setRejectModal(null)}>{t('common.cancel')}</button>
            <button type="button" className="btn btn-danger" disabled={busy || !rejectReason.trim()} onClick={handleReject}>
              {t('app.btn.confirmReject')}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label>{t('app.rejectReasonLabel')}</label>
          <textarea
            rows={4}
            className="form-control"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder={t('app.rejectReasonPlaceholder')}
          />
        </div>
      </Modal>
      <AssetInspectModal itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
    </div>
  );
}
