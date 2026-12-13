import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import { AlertBanner, Badge, CategoryBadge } from '../components/UI';
import AssetInspectModal from '../components/AssetInspectModal';

export default function InventoryPage({ user }) {
  const { t } = useI18n();
  const isRegistrar = user.role === 'REGISTRAR';
  const [tab, setTab] = useState('HANGAR');
  const [hangarFilter, setHangarFilter] = useState('ALL');
  const [depots, setDepots] = useState([]);
  const [items, setItems] = useState([]);
  const [lots, setLots] = useState([]);
  const [depotSummary, setDepotSummary] = useState([]);
  const [inspectItemId, setInspectItemId] = useState(null);
  const [alert, setAlert] = useState(null);

  const [stockForm, setStockForm] = useState({
    itemId: '',
    depotId: '',
    lotNumber: '',
    receivedQuantity: '10',
    receivedDate: new Date().toISOString().slice(0, 10),
    expiryDate: ''
  });

  const [itemForm, setItemForm] = useState({
    nsn: '',
    modelCode: '',
    itemName: '',
    category: 'TANK',
    unitOfIssue: 'UNIT',
    unitWeightKg: '55000',
    shelfLifeDays: '',
    reorderLevel: '4',
    manufacturer: '',
    originCountry: 'Turkiye',
    crewCapacity: '4',
    maxSpeedKmh: '65',
    rangeKm: '500',
    primaryArmament: '',
    armorOrAirframe: '',
    engineSpec: '',
    roleDescription: ''
  });

  async function loadAll() {
    try {
      const [depRes, itemRes, stockRes] = await Promise.all([
        apiRequest('/inventory/depots'),
        apiRequest('/inventory/items'),
        apiRequest('/inventory/stocks')
      ]);
      setDepots(depRes.depots || []);
      setItems(itemRes.items || []);
      setLots(stockRes.lots || []);
      setDepotSummary(stockRes.depotSummary || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const selectedItem = items.find((i) => String(i.ItemID) === String(stockForm.itemId));
  const compatibleDepots = selectedItem
    ? depots.filter((d) =>
        selectedItem.Category === 'AMMUNITION'
          ? d.DepotType === 'AMMUNITION_DEPOT'
          : d.DepotType === 'HANGAR'
      )
    : depots;

  async function handleAddStock(e) {
    e.preventDefault();
    setAlert(null);
    try {
      await apiRequest('/inventory/stocks', {
        method: 'POST',
        body: {
          depotId: Number(stockForm.depotId),
          itemId: Number(stockForm.itemId),
          lotNumber: stockForm.lotNumber,
          receivedQuantity: Number(stockForm.receivedQuantity),
          receivedDate: stockForm.receivedDate,
          expiryDate: selectedItem?.Category === 'AMMUNITION' && stockForm.expiryDate ? stockForm.expiryDate : null
        }
      });
      setAlert({ type: 'success', message: t('inv.msg.stockAdded') });
      setStockForm((f) => ({ ...f, lotNumber: '', receivedQuantity: '10', expiryDate: '' }));
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function handleAddItem(e) {
    e.preventDefault();
    setAlert(null);
    try {
      await apiRequest('/inventory/items', {
        method: 'POST',
        body: {
          ...itemForm,
          unitWeightKg: Number(itemForm.unitWeightKg),
          reorderLevel: Number(itemForm.reorderLevel),
          shelfLifeDays: itemForm.category === 'AMMUNITION' ? Number(itemForm.shelfLifeDays || 1825) : null
        }
      });
      setAlert({ type: 'success', message: t('inv.msg.itemAdded') });
      setItemForm((f) => ({ ...f, nsn: '', modelCode: '', itemName: '', primaryArmament: '', armorOrAirframe: '', engineSpec: '', roleDescription: '' }));
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  async function toggleQuarantine(lot) {
    setAlert(null);
    try {
      await apiRequest(`/inventory/stocks/${lot.StockID}/quarantine`, {
        method: 'PATCH',
        body: { isQuarantined: !lot.IsQuarantined }
      });
      setAlert({
        type: 'success',
        message: t('inv.msg.quarToggled', {
          lot: lot.LotNumber,
          state: !lot.IsQuarantined ? t('common.maintenance') : t('common.ready')
        })
      });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  }

  const allHangarLots = lots.filter((l) => l.DepotType === 'HANGAR');
  const hangarLots = hangarFilter === 'ALL'
    ? allHangarLots
    : allHangarLots.filter((l) => l.Category === hangarFilter);
  const ammoLots = lots.filter((l) => l.DepotType === 'AMMUNITION_DEPOT');

  return (
    <div>
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      <div className="info-banner">
        {t('inv.banner')}
        {!isRegistrar && t('inv.readonlyNote')}
      </div>

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'HANGAR' ? 'active' : ''}`} onClick={() => setTab('HANGAR')}>
          {t('inv.tab.hangar', { count: allHangarLots.length })}
        </button>
        <button type="button" className={`tab-btn ${tab === 'AMMO' ? 'active' : ''}`} onClick={() => setTab('AMMO')}>
          {t('inv.tab.ammo', { count: ammoLots.length })}
        </button>
        <button type="button" className={`tab-btn ${tab === 'SUMMARY' ? 'active' : ''}`} onClick={() => setTab('SUMMARY')}>
          {t('inv.tab.summary', { count: depotSummary.length })}
        </button>
        {isRegistrar && (
          <button type="button" className={`tab-btn ${tab === 'ADD' ? 'active' : ''}`} onClick={() => setTab('ADD')}>
            {t('inv.tab.add')}
          </button>
        )}
      </div>

      {tab === 'ADD' && isRegistrar && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3>{t('inv.addStockTitle')}</h3>
            </div>
            <form className="card-body" onSubmit={handleAddStock}>
              <div className="form-grid">
                <div className="form-group">
                  <label>{t('inv.field.item')}</label>
                  <select className="form-control" value={stockForm.itemId} onChange={(e) => setStockForm({ ...stockForm, itemId: e.target.value, depotId: '' })} required>
                    <option value="">{t('inv.field.selectItem')}</option>
                    {items.map((i) => (
                      <option key={i.ItemID} value={i.ItemID}>[{i.Category}] {i.ModelCode} — {i.ItemName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t('inv.field.depot')}</label>
                  <select className="form-control" value={stockForm.depotId} onChange={(e) => setStockForm({ ...stockForm, depotId: e.target.value })} required>
                    <option value="">{t('inv.field.selectDepot')}</option>
                    {compatibleDepots.map((d) => (
                      <option key={d.DepotID} value={d.DepotID}>{d.DepotCode} — {d.DepotName} ({t(`depot.${d.DepotType}`)})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t('inv.field.lot')}</label>
                  <input className="form-control" value={stockForm.lotNumber} onChange={(e) => setStockForm({ ...stockForm, lotNumber: e.target.value })} placeholder="HNG-ALTAY-02" required />
                </div>
                <div className="form-group">
                  <label>{t('inv.field.qty')}</label>
                  <input type="number" min="1" className="form-control" value={stockForm.receivedQuantity} onChange={(e) => setStockForm({ ...stockForm, receivedQuantity: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>{t('inv.field.recvDate')}</label>
                  <input type="date" className="form-control" value={stockForm.receivedDate} onChange={(e) => setStockForm({ ...stockForm, receivedDate: e.target.value })} required />
                </div>
                {selectedItem?.Category === 'AMMUNITION' && (
                  <div className="form-group">
                    <label>{t('inv.field.expDate')}</label>
                    <input type="date" className="form-control" value={stockForm.expiryDate} onChange={(e) => setStockForm({ ...stockForm, expiryDate: e.target.value })} required />
                  </div>
                )}
              </div>
              <div style={{ marginTop: 14 }}>
                <button type="submit" className="btn btn-primary">{t('inv.btn.saveStock')}</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>{t('inv.addItemTitle')}</h3>
            </div>
            <form className="card-body" onSubmit={handleAddItem}>
              <div className="form-grid">
                <div className="form-group">
                  <label>{t('inv.field.nsn')}</label>
                  <input className="form-control" value={itemForm.nsn} onChange={(e) => setItemForm({ ...itemForm, nsn: e.target.value })} maxLength={13} placeholder="2350019999999" required />
                </div>
                <div className="form-group">
                  <label>{t('inv.field.modelCode')}</label>
                  <input className="form-control" value={itemForm.modelCode} onChange={(e) => setItemForm({ ...itemForm, modelCode: e.target.value.toUpperCase() })} placeholder="ALTAY-T3" required />
                </div>
                <div className="form-group">
                  <label>{t('common.category')}</label>
                  <select className="form-control" value={itemForm.category} onChange={(e) => {
                    const cat = e.target.value;
                    setItemForm({ ...itemForm, category: cat, unitOfIssue: cat === 'AMMUNITION' ? 'CRATE' : 'UNIT' });
                  }}>
                    <option value="AIRCRAFT">AIRCRAFT</option>
                    <option value="TANK">TANK</option>
                    <option value="AMMUNITION">AMMUNITION</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>{t('inv.field.itemName')}</label>
                  <input className="form-control" value={itemForm.itemName} onChange={(e) => setItemForm({ ...itemForm, itemName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>{t('inv.field.mfg')}</label>
                  <input className="form-control" value={itemForm.manufacturer} onChange={(e) => setItemForm({ ...itemForm, manufacturer: e.target.value })} placeholder="BMC / TUSAS / MKE" />
                </div>
                <div className="form-group">
                  <label>{t('inv.field.weight')}</label>
                  <input type="number" step="0.01" min="0.1" className="form-control" value={itemForm.unitWeightKg} onChange={(e) => setItemForm({ ...itemForm, unitWeightKg: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>{t('inv.field.armament')}</label>
                  <input className="form-control" value={itemForm.primaryArmament} onChange={(e) => setItemForm({ ...itemForm, primaryArmament: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>{t('inv.field.engine')}</label>
                  <input className="form-control" value={itemForm.engineSpec} onChange={(e) => setItemForm({ ...itemForm, engineSpec: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <button type="submit" className="btn btn-info">{t('inv.btn.saveItem')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {(tab === 'HANGAR' || tab === 'AMMO') && (
        <div className="card">
          <div className="card-header">
            <h3>{tab === 'HANGAR' ? t('inv.tab.hangar', { count: hangarLots.length }) : t('inv.tab.ammo', { count: ammoLots.length })}</h3>
            {tab === 'HANGAR' && (
              <div className="inline-row">
                {['ALL', 'AIRCRAFT', 'TANK'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`btn btn-sm ${hangarFilter === f ? 'btn-primary' : ''}`}
                    onClick={() => setHangarFilter(f)}
                  >
                    {f === 'ALL' ? t('common.all') : f}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('inv.col.facility')}</th>
                  <th>{t('common.category')}</th>
                  <th>{t('inv.col.modelSpec')}</th>
                  <th>{t('inv.col.lot')}</th>
                  <th>{t('inv.col.readyTotal')}</th>
                  {tab === 'AMMO' && <th>{t('inv.col.expiry')}</th>}
                  <th>{t('common.status')}</th>
                  <th>{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {(tab === 'HANGAR' ? hangarLots : ammoLots).map((l) => (
                  <tr key={l.StockID}>
                    <td><strong>{l.DepotCode}</strong></td>
                    <td><CategoryBadge category={l.Category} /></td>
                    <td>
                      <strong>{l.ItemName}</strong>
                      <div className="muted">
                        <code>{l.ModelCode}</code> · {l.Manufacturer || ''} {l.MaxSpeedKmh ? `· ${l.MaxSpeedKmh} km/h` : ''}
                      </div>
                    </td>
                    <td><code>{l.LotNumber}</code></td>
                    <td><Badge tone={l.Available > 0 ? 'green' : 'gray'}>{l.Available} / {l.QuantityOnHand}</Badge></td>
                    {tab === 'AMMO' && (
                      <td>
                        {l.ExpiryDate || '-'}
                        {l.DaysToExpiry !== null && <div className="muted">{l.DaysToExpiry} {t('common.days')}</div>}
                      </td>
                    )}
                    <td>
                      {l.IsQuarantined ? (
                        <Badge tone="danger">{tab === 'HANGAR' ? t('common.maintenance') : t('common.quarantine')}</Badge>
                      ) : l.IsExpired ? (
                        <Badge tone="danger">{t('common.expired')}</Badge>
                      ) : (
                        <Badge tone="green">{t('common.ready')}</Badge>
                      )}
                    </td>
                    <td>
                      <div className="inline-row">
                        <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(l.ItemID)}>
                          {t('common.inspect3d')}
                        </button>
                        {isRegistrar && (
                          <button
                            type="button"
                            className={`btn btn-sm ${l.IsQuarantined ? 'btn-primary' : 'btn-warn'}`}
                            onClick={() => toggleQuarantine(l)}
                          >
                            {l.IsQuarantined ? t('common.activate') : (tab === 'HANGAR' ? t('common.putMaintenance') : t('common.putQuarantine'))}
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
      )}

      {tab === 'SUMMARY' && (
        <div className="card">
          <div className="card-header">
            <h3>{t('inv.tab.summary', { count: depotSummary.length })}</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('inv.col.facility')}</th>
                  <th>{t('common.category')}</th>
                  <th>{t('dash.col.model')}</th>
                  <th>{t('inv.col.available')}</th>
                  <th>{t('inv.col.reorder')}</th>
                  <th>{t('inv.col.alert')}</th>
                  <th>{t('dash.col.inspect3d')}</th>
                </tr>
              </thead>
              <tbody>
                {depotSummary.map((r) => (
                  <tr key={`${r.DepotID}-${r.ItemID}`}>
                    <td><strong>{r.DepotCode}</strong> · {r.DepotName}</td>
                    <td><CategoryBadge category={r.Category} /></td>
                    <td>{r.ItemName}</td>
                    <td><strong>{r.TotalAvailable}</strong> / {r.TotalOnHand}</td>
                    <td>{r.ReorderLevel}</td>
                    <td>{r.IsBelowReorder ? <Badge tone="danger">{t('common.critical')}</Badge> : <Badge tone="green">{t('common.sufficient')}</Badge>}</td>
                    <td>
                      <button type="button" className="btn btn-sm btn-info" onClick={() => setInspectItemId(r.ItemID)}>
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

      <AssetInspectModal itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
    </div>
  );
}
