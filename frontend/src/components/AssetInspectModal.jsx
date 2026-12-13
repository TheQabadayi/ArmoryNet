import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useI18n } from '../i18n/I18nContext';
import ThreeAssetViewer from './ThreeAssetViewer';
import { Badge, CategoryBadge } from './UI';

export default function AssetInspectModal({ itemId, onClose }) {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [renderMode, setRenderMode] = useState('tactical');
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    if (!itemId) {
      setData(null);
      return;
    }
    setError('');
    setData(null);
    apiRequest(`/inventory/items/${itemId}`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [itemId]);

  if (!itemId) return null;

  const item = data?.item;
  const lots = data?.lots || [];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="inline-row">
            <h3>{t('insp.title')}</h3>
            {item && <CategoryBadge category={item.Category} />}
            {item?.ModelCode && <Badge tone="gray">{item.ModelCode}</Badge>}
          </div>
          <button type="button" className="alert-close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          {!item && !error && <div className="muted" style={{ padding: 24 }}>{t('insp.loading')}</div>}

          {item && (
            <div className="inspect-grid">
              <div>
                <div className="three-stage-wrap">
                  <ThreeAssetViewer
                    item={item}
                    renderMode={renderMode}
                    autoRotate={autoRotate}
                    height={390}
                  />
                  <div className="three-hud-bar">
                    <div className="inline-row">
                      <button
                        type="button"
                        className={`btn btn-sm ${renderMode === 'tactical' ? 'btn-primary' : ''}`}
                        onClick={() => setRenderMode('tactical')}
                      >
                        {t('insp.mode.tactical')}
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${renderMode === 'hologram' ? 'btn-info' : ''}`}
                        onClick={() => setRenderMode('hologram')}
                      >
                        {t('insp.mode.hologram')}
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${renderMode === 'nvg' ? 'btn-primary' : ''}`}
                        onClick={() => setRenderMode('nvg')}
                      >
                        {t('insp.mode.nvg')}
                      </button>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${autoRotate ? 'btn-info' : ''}`}
                      onClick={() => setAutoRotate((r) => !r)}
                    >
                      {autoRotate ? t('insp.rotateOn') : t('insp.rotateOff')}
                    </button>
                  </div>
                </div>
                <div className="muted" style={{ marginTop: 8, textAlign: 'center' }}>
                  {t('insp.hint')}
                </div>
              </div>

              <div className="inspect-dossier">
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 4 }}>{item.ItemName}</h2>
                <p className="muted" style={{ marginBottom: 14 }}>{item.RoleDescription || '-'}</p>

                <div className="spec-grid">
                  <div className="spec-box">
                    <span className="spec-label">{t('insp.spec.nsnModel')}</span>
                    <span className="spec-val"><code>{item.NSN}</code> · {item.ModelCode}</span>
                  </div>
                  <div className="spec-box">
                    <span className="spec-label">{t('insp.spec.mfgOrigin')}</span>
                    <span className="spec-val">{item.Manufacturer || '-'} ({item.OriginCountry || '-'})</span>
                  </div>
                  <div className="spec-box">
                    <span className="spec-label">{t('insp.spec.weight')}</span>
                    <span className="spec-val">{Number(item.UnitWeightKg).toLocaleString()} kg</span>
                  </div>
                  <div className="spec-box">
                    <span className="spec-label">{t('insp.spec.crew')}</span>
                    <span className="spec-val">
                      {item.CrewCapacity === 0
                        ? t('insp.spec.unmanned')
                        : (item.CrewCapacity ? t('insp.spec.personnel', { count: item.CrewCapacity }) : '-')}
                    </span>
                  </div>
                  {item.MaxSpeedKmh && (
                    <div className="spec-box">
                      <span className="spec-label">{t('insp.spec.speed')}</span>
                      <span className="spec-val">{item.MaxSpeedKmh} km/h</span>
                    </div>
                  )}
                  {item.RangeKm && (
                    <div className="spec-box">
                      <span className="spec-label">{t('insp.spec.range')}</span>
                      <span className="spec-val">{Number(item.RangeKm).toLocaleString()} km</span>
                    </div>
                  )}
                </div>

                <div className="spec-detail-list">
                  {item.PrimaryArmament && (
                    <div><span className="spec-label">{t('insp.spec.armament')}</span> <strong>{item.PrimaryArmament}</strong></div>
                  )}
                  {item.ArmorOrAirframe && (
                    <div><span className="spec-label">{t('insp.spec.armor')}</span> <strong>{item.ArmorOrAirframe}</strong></div>
                  )}
                  {item.EngineSpec && (
                    <div><span className="spec-label">{t('insp.spec.engine')}</span> <strong>{item.EngineSpec}</strong></div>
                  )}
                </div>

                <div className="inline-row" style={{ margin: '14px 0 10px' }}>
                  <Badge tone="green">{t('common.ready')}: {item.TotalAvailable} {item.UnitOfIssue}</Badge>
                  <Badge tone="info">{t('mon.col.total')}: {item.TotalOnHand}</Badge>
                  <Badge tone="warn">{t('mon.col.reserved')}: {item.TotalReserved}</Badge>
                  {Number(item.MaintenanceUnits) > 0 && (
                    <Badge tone="danger">{t('common.maintenance')}: {item.MaintenanceUnits}</Badge>
                  )}
                </div>

                {lots.length > 0 && (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>{t('inv.col.facility')}</th>
                          <th>{t('inv.col.lot')}</th>
                          <th>{t('common.ready')}</th>
                          <th>{t('common.status')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lots.map((l) => (
                          <tr key={l.StockID}>
                            <td><strong>{l.DepotCode}</strong> ({t(`depot.${l.DepotType}`)})</td>
                            <td><code>{l.LotNumber}</code></td>
                            <td>{l.Available} / {l.QuantityOnHand}</td>
                            <td>
                              {l.IsQuarantined
                                ? <Badge tone="danger">{t('common.maintenance')}</Badge>
                                : <Badge tone="green">{t('common.ready')}</Badge>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
