import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, Modal, StatusBadge } from '../components/UI';

export default function CommandersPage() {
  const { t } = useI18n();
  const [units, setUnits] = useState([]);
  const [personnel, setPersonnel] = useState([]);
  const [alert, setAlert] = useState(null);
  const [transferTarget, setTransferTarget] = useState(null);
  const [newCommanderId, setNewCommanderId] = useState('');
  const [form, setForm] = useState({
    serviceNumber: '',
    firstName: '',
    lastName: '',
    rankCode: 'COL',
    role: 'COMMANDER',
    unitId: '',
    clearanceLevel: 'SECRET',
    assignAsUnitCommander: true,
    loginPassword: ''
  });

  async function loadAll() {
    try {
      const [uRes, pRes] = await Promise.all([
        apiRequest('/command/units'),
        apiRequest('/command/personnel')
      ]);
      setUnits(uRes.units || []);
      setPersonnel(pRes.personnel || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleRegister(e) {
    e.preventDefault();
    setAlert(null);
    try {
      await apiRequest('/command/commanders', {
        method: 'POST',
        body: { ...form, unitId: Number(form.unitId) }
      });
      setAlert({
        type: 'success',
        message: t('cmd.msg.created', {
          rank: form.rankCode,
          name: `${form.firstName} ${form.lastName}`,
          role: t(`role.${form.role}`)
        })
      });
      setForm({
        serviceNumber: '',
        firstName: '',
        lastName: '',
        rankCode: 'COL',
        role: 'COMMANDER',
        unitId: '',
        clearanceLevel: 'SECRET',
        assignAsUnitCommander: true,
        loginPassword: ''
      });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function handleStatusChange(person, status) {
    setAlert(null);
    try {
      await apiRequest(`/command/personnel/${person.PersonnelID}`, {
        method: 'PATCH',
        body: { status }
      });
      setAlert({ type: 'success', message: t('sol.msg.statusUpdated', { name: `${person.FirstName} ${person.LastName}` }) });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function handleUnitChange(person, unitId) {
    setAlert(null);
    try {
      await apiRequest(`/command/personnel/${person.PersonnelID}`, {
        method: 'PATCH',
        body: { unitId: Number(unitId) }
      });
      setAlert({ type: 'success', message: t('cmd.msg.unitUpdated', { name: `${person.FirstName} ${person.LastName}` }) });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
      loadAll();
    }
  }

  function openTransferModal(person) {
    const candidates = personnel
      .filter(
        (x) =>
          Number(x.PersonnelID) !== Number(person.PersonnelID) &&
          !Boolean(x.IsAssignedCommander) &&
          x.Status === 'ACTIVE' &&
          ['COMMANDER', 'SYS_GENERAL'].includes(x.Role)
      )
      .sort((a, b) => {
        const aSame = Number(a.UnitID) === Number(person.UnitID) ? 0 : 1;
        const bSame = Number(b.UnitID) === Number(person.UnitID) ? 0 : 1;
        return aSame - bSame || Number(a.PersonnelID) - Number(b.PersonnelID);
      });
    setTransferTarget({ person, candidates });
    setNewCommanderId(candidates.length ? String(candidates[0].PersonnelID) : '');
  }

  async function handleTransferSubmit(e) {
    e.preventDefault();
    if (!transferTarget) return;
    setAlert(null);
    const { person } = transferTarget;
    try {
      await apiRequest(`/command/units/${person.UnitID}/commander`, {
        method: 'PATCH',
        body: { commanderId: newCommanderId ? Number(newCommanderId) : null }
      });
      setAlert({
        type: 'success',
        message: t('cmd.msg.transferred', { unit: `${person.UnitCode} — ${person.UnitName}` })
      });
      setTransferTarget(null);
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      <div className="card">
        <div className="card-header">
          <h3>{t('cmd.addTitle')}</h3>
          <Badge tone="warn">{t('cmd.badge')}</Badge>
        </div>
        <form className="card-body" onSubmit={handleRegister}>
          <div className="form-grid">
            <div className="form-group">
              <label>{t('sol.field.sn')}</label>
              <input className="form-control" value={form.serviceNumber} onChange={(e) => setForm({ ...form, serviceNumber: e.target.value.toUpperCase() })} placeholder="AN20260020" maxLength={10} required />
            </div>
            <div className="form-group">
              <label>{t('sol.field.firstName')}</label>
              <input className="form-control" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>{t('sol.field.lastName')}</label>
              <input className="form-control" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>{t('sol.field.rank')}</label>
              <select className="form-control" value={form.rankCode} onChange={(e) => setForm({ ...form, rankCode: e.target.value })}>
                {['LT', 'CPT', 'MAJ', 'LTC', 'COL', 'BG', 'MG', 'GEN'].map((rk) => (
                  <option key={rk} value={rk}>{t(`rank.${rk}`)} ({rk})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>{t('cmd.field.role')}</label>
              <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {['COMMANDER', 'REGISTRAR', 'DISPATCHER', 'SYS_GENERAL'].map((rl) => (
                  <option key={rl} value={rl}>{rl} ({t(`role.${rl}`)})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>{t('cmd.field.unit')}</label>
              <select className="form-control" value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} required>
                <option value="">{t('sol.field.selectUnit')}</option>
                {units.map((u) => <option key={u.UnitID} value={u.UnitID}>{u.UnitCode} — {u.UnitName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>{t('sol.field.clearance')}</label>
              <select className="form-control" value={form.clearanceLevel} onChange={(e) => setForm({ ...form, clearanceLevel: e.target.value })}>
                <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                <option value="SECRET">SECRET</option>
                <option value="TOP_SECRET">TOP_SECRET</option>
              </select>
            </div>
            <div className="form-group">
              <label>{t('cmd.field.password')}</label>
              <input type="password" className="form-control" value={form.loginPassword} onChange={(e) => setForm({ ...form, loginPassword: e.target.value })} minLength={8} required />
            </div>
          </div>

          {form.role === 'COMMANDER' && (
            <label className="inline-row" style={{ marginTop: 12, cursor: 'pointer', fontSize: '0.85rem' }}>
              <input type="checkbox" checked={form.assignAsUnitCommander} onChange={(e) => setForm({ ...form, assignAsUnitCommander: e.target.checked })} />
              <span>{t('cmd.field.assignUnitCmd')}</span>
            </label>
          )}

          <div style={{ marginTop: 14 }}>
            <button type="submit" className="btn btn-primary">{t('cmd.btn.create')}</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>{t('cmd.listTitle', { count: personnel.length })}</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('sol.col.sn')}</th>
                <th>{t('sol.col.name')}</th>
                <th>{t('dash.role')}</th>
                <th>{t('common.unit')}</th>
                <th>{t('sol.field.clearance')}</th>
                <th>{t('common.status')}</th>
                <th>{t('sol.col.updateStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {personnel.map((p) => (
                <tr key={p.PersonnelID}>
                  <td><code>{p.ServiceNumber}</code></td>
                  <td>
                    <strong>{p.RankCode} {p.FirstName} {p.LastName}</strong>
                    {Boolean(p.IsAssignedCommander) && (
                      <div className="inline-row" style={{ marginTop: 4 }}>
                        <Badge tone="green">{t('cmd.unitCmdBadge')}</Badge>
                        <button type="button" className="btn btn-sm btn-warn" onClick={() => openTransferModal(p)}>
                          {t('cmd.btn.transfer')}
                        </button>
                      </div>
                    )}
                  </td>
                  <td><Badge tone={p.Role === 'SYS_GENERAL' ? 'warn' : p.Role === 'COMMANDER' ? 'green' : 'info'}>{t(`role.${p.Role}`)}</Badge></td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '4px 8px', minWidth: 210 }}
                      value={p.UnitID}
                      onChange={(e) => handleUnitChange(p, e.target.value)}
                    >
                      {units.map((u) => (
                        <option key={u.UnitID} value={u.UnitID}>
                          {u.UnitCode} — {u.UnitName}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{p.ClearanceLevel}</td>
                  <td><StatusBadge status={p.Status} /></td>
                  <td>
                    <select className="form-control" style={{ padding: '4px 8px', width: 145 }} value={p.Status} onChange={(e) => handleStatusChange(p, e.target.value)}>
                      {['ACTIVE', 'ON_LEAVE', 'DISCHARGED'].map((st) => (
                        <option key={st} value={st}>{t(`status.${st}`)}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(transferTarget)}
        title={
          transferTarget
            ? t('cmd.modal.transferTitle', { unit: `${transferTarget.person.UnitCode} — ${transferTarget.person.UnitName}` })
            : ''
        }
        onClose={() => setTransferTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setTransferTarget(null)}>{t('common.close')}</button>
            <button type="submit" form="transfer-command-form" className="btn btn-primary">{t('cmd.btn.confirmTransfer')}</button>
          </>
        }
      >
        {transferTarget && (
          <form id="transfer-command-form" onSubmit={handleTransferSubmit}>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>{t('cmd.modal.currentCmd')}</label>
              <input
                className="form-control"
                value={`${transferTarget.person.RankCode} ${transferTarget.person.FirstName} ${transferTarget.person.LastName} (${transferTarget.person.ServiceNumber})`}
                disabled
              />
            </div>
            <div className="form-group">
              <label>{t('cmd.modal.newCmd')}</label>
              <select className="form-control" value={newCommanderId} onChange={(e) => setNewCommanderId(e.target.value)}>
                <option value="">{t('cmd.modal.unassign')}</option>
                {transferTarget.candidates.map((c) => (
                  <option key={c.PersonnelID} value={c.PersonnelID}>
                    {c.RankCode} {c.FirstName} {c.LastName} ({c.ServiceNumber} · {c.UnitCode} · {c.Role})
                  </option>
                ))}
              </select>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
