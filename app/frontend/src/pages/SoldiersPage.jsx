import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, StatusBadge } from '../components/UI';
import SoldierIdCardModal from '../components/SoldierIdCardModal';

const SPECIALTIES = ['INFANTRY', 'TANK_CREW', 'AVIATION_TECH', 'ORDNANCE', 'CONVOY_ESCORT'];
const PAGE_SIZE = 30;

export default function SoldiersPage({ user }) {
  const { t } = useI18n();
  const isRegistrar = user.role === 'REGISTRAR';
  const [soldiers, setSoldiers] = useState([]);
  const [units, setUnits] = useState([]);
  const [filterUnit, setFilterUnit] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [page, setPage] = useState(1);
  const [inspectSoldier, setInspectSoldier] = useState(null);
  const [alert, setAlert] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    serviceNumber: '',
    firstName: '',
    lastName: '',
    rankCode: 'PVT',
    unitId: '',
    specialty: 'INFANTRY',
    bloodType: 'O+',
    birthDate: '2001-06-15',
    birthCity: 'Ankara',
    enlistmentDate: new Date().toISOString().slice(0, 10),
    callsign: '',
    clearanceLevel: 'CONFIDENTIAL',
    weaponQualification: 'MPT-76 Standard Rifle',
    emergencyContact: '',
    serviceNotes: ''
  });

  async function loadAll(unitF = filterUnit, statusF = filterStatus, q = searchQ) {
    try {
      const qs = new URLSearchParams();
      if (unitF) qs.set('unitId', unitF);
      if (statusF) qs.set('status', statusF);
      if (q.trim()) qs.set('q', q.trim());
      const queryStr = qs.toString() ? `?${qs.toString()}` : '';
      const [sRes, uRes] = await Promise.all([
        apiRequest(`/soldiers${queryStr}`),
        apiRequest('/command/units')
      ]);
      setSoldiers(sRes.soldiers || []);
      setUnits(uRes.units || []);
      setPage(1);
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
      await apiRequest('/soldiers', {
        method: 'POST',
        body: { ...form, unitId: Number(form.unitId) }
      });
      setAlert({ type: 'success', message: t('sol.msg.registered', { name: `${form.firstName} ${form.lastName}` }) });
      setForm((f) => ({ ...f, serviceNumber: '', firstName: '', lastName: '', callsign: '', emergencyContact: '', serviceNotes: '' }));
      setShowAdd(false);
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function updateStatus(soldier, status) {
    setAlert(null);
    try {
      await apiRequest(`/soldiers/${soldier.SoldierID}`, {
        method: 'PATCH',
        body: { status }
      });
      setAlert({ type: 'success', message: t('sol.msg.statusUpdated', { name: `${soldier.FirstName} ${soldier.LastName}` }) });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  const totalPages = Math.max(1, Math.ceil(soldiers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleSoldiers = soldiers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {isRegistrar && (
        <div className="card">
          <div className="card-header">
            <div className="inline-row">
              <h3>{t('sol.addTitle')}</h3>
              <Badge tone="info">{t('sol.registrarBadge')}</Badge>
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setShowAdd((s) => !s)}>
              {showAdd ? t('sol.hideForm') : t('sol.showForm')}
            </button>
          </div>
          {showAdd && (
            <form className="card-body" onSubmit={handleRegister}>
              <div className="form-grid">
                <div className="form-group">
                  <label>{t('sol.field.sn')}</label>
                  <input className="form-control" value={form.serviceNumber} onChange={(e) => setForm({ ...form, serviceNumber: e.target.value.toUpperCase() })} placeholder="AS20260421" maxLength={10} required />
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
                    {['PVT', 'CPL', 'SGT', 'SSG'].map((rk) => (
                      <option key={rk} value={rk}>{t(`rank.${rk}`)} ({rk})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t('sol.field.unit')}</label>
                  <select className="form-control" value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} required>
                    <option value="">{t('sol.field.selectUnit')}</option>
                    {units.map((u) => <option key={u.UnitID} value={u.UnitID}>{u.UnitCode} — {u.UnitName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t('sol.field.specialty')}</label>
                  <select className="form-control" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })}>
                    {SPECIALTIES.map((sp) => <option key={sp} value={sp}>{t(`spec.${sp}`)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t('sol.field.blood')}</label>
                  <select className="form-control" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t('sol.field.birthDate')}</label>
                  <input type="date" className="form-control" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>{t('sol.field.birthCity')}</label>
                  <input className="form-control" value={form.birthCity} onChange={(e) => setForm({ ...form, birthCity: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>{t('sol.field.callsign')}</label>
                  <input className="form-control" value={form.callsign} onChange={(e) => setForm({ ...form, callsign: e.target.value.toUpperCase() })} placeholder="KURT-96" />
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
                  <label>{t('sol.field.weapon')}</label>
                  <input className="form-control" value={form.weaponQualification} onChange={(e) => setForm({ ...form, weaponQualification: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>{t('sol.field.emergency')}</label>
                  <input className="form-control" value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>{t('sol.field.notes')}</label>
                  <input className="form-control" value={form.serviceNotes} onChange={(e) => setForm({ ...form, serviceNotes: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <button type="submit" className="btn btn-primary">{t('sol.btn.register')}</button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="inline-row">
            <h3>{t('sol.archiveTitle')}</h3>
            <Badge tone="green">{t('sol.countBadge', { count: soldiers.length })}</Badge>
          </div>
          <div className="inline-row">
            <input
              className="form-control"
              style={{ width: 230 }}
              placeholder={t('sol.searchPlaceholder')}
              value={searchQ}
              onChange={(e) => {
                setSearchQ(e.target.value);
                loadAll(filterUnit, filterStatus, e.target.value);
              }}
            />
            {user.role !== 'COMMANDER' && (
              <select
                className="form-control"
                style={{ width: 210 }}
                value={filterUnit}
                onChange={(e) => {
                  setFilterUnit(e.target.value);
                  loadAll(e.target.value, filterStatus, searchQ);
                }}
              >
                <option value="">{t('sol.allUnits')}</option>
                {units.map((u) => <option key={u.UnitID} value={u.UnitID}>{u.UnitCode} — {u.UnitName}</option>)}
              </select>
            )}
            <select
              className="form-control"
              style={{ width: 150 }}
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                loadAll(filterUnit, e.target.value, searchQ);
              }}
            >
              <option value="">{t('sol.allStatuses')}</option>
              {['ACTIVE', 'DEPLOYED', 'ON_LEAVE', 'DISCHARGED'].map((st) => (
                <option key={st} value={st}>{t(`status.${st}`)}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('sol.col.sn')}</th>
                <th>{t('sol.col.name')}</th>
                <th>{t('sol.col.callsign')}</th>
                <th>{t('common.unit')}</th>
                <th>{t('sol.col.specialty')}</th>
                <th>{t('sol.col.blood')}</th>
                <th>{t('common.status')}</th>
                <th>{t('sol.col.idCard')}</th>
                {isRegistrar && <th>{t('sol.col.updateStatus')}</th>}
              </tr>
            </thead>
            <tbody>
              {visibleSoldiers.map((s) => (
                <tr key={s.SoldierID}>
                  <td><code>{s.ServiceNumber}</code></td>
                  <td><strong>{s.RankCode} {s.FirstName} {s.LastName}</strong><div className="muted">{s.BirthCity}</div></td>
                  <td><Badge tone="info">{s.Callsign}</Badge></td>
                  <td><strong>{s.UnitCode}</strong></td>
                  <td>{t(`spec.${s.Specialty}`)}</td>
                  <td><Badge tone="danger">{s.BloodType}</Badge></td>
                  <td><StatusBadge status={s.Status} /></td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-info"
                      onClick={() => setInspectSoldier(s)}
                    >
                      {t('common.inspectId')}
                    </button>
                  </td>
                  {isRegistrar && (
                    <td>
                      <select
                        className="form-control"
                        style={{ padding: '4px 8px', width: 135 }}
                        value={s.Status}
                        onChange={(e) => updateStatus(s, e.target.value)}
                      >
                        {['ACTIVE', 'DEPLOYED', 'ON_LEAVE', 'DISCHARGED'].map((st) => (
                          <option key={st} value={st}>{t(`status.${st}`)}</option>
                        ))}
                      </select>
                    </td>
                  )}
                </tr>
              ))}
              {!visibleSoldiers.length && (
                <tr><td colSpan={isRegistrar ? 9 : 8} className="muted">{t('sol.empty')}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="card-body inline-row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--border)' }}>
            <span className="muted">
              {t('common.pageOf', { page: currentPage, totalPages, total: soldiers.length })}
            </span>
            <div className="inline-row">
              <button type="button" className="btn btn-sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                {t('common.previous')}
              </button>
              <button type="button" className="btn btn-sm" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
                {t('common.next')}
              </button>
            </div>
          </div>
        )}
      </div>

      <SoldierIdCardModal soldier={inspectSoldier} onClose={() => setInspectSoldier(null)} />
    </div>
  );
}
