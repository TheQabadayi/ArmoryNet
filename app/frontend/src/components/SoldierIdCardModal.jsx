import React from 'react';
import { useI18n } from '../i18n/I18nContext';
import BrandLogo from './BrandLogo';
import { Badge, StatusBadge } from './UI';

function RankInsigniaSvg({ rankCode }) {
  const count = rankCode === 'SSG' ? 3 : rankCode === 'SGT' ? 2 : rankCode === 'CPL' ? 1 : 0;
  return (
    <svg width="56" height="44" viewBox="0 0 56 44" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="53" height="41" rx="7" fill="#0f4c31" stroke="#b7d9c6" strokeWidth="1.5" />
      <rect x="5" y="5" width="46" height="34" rx="4.5" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      {count === 0 ? (
        <>
          <circle cx="28" cy="22" r="7" stroke="#ffffff" strokeWidth="2.4" />
          <circle cx="28" cy="22" r="2.2" fill="#ffffff" />
        </>
      ) : (
        Array.from({ length: count }).map((_, i) => (
          <polyline
            key={i}
            points={`14,${30 - i * 7.5} 28,${19 - i * 7.5} 42,${30 - i * 7.5}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))
      )}
    </svg>
  );
}

function SoldierPortraitSvg({ initials }) {
  return (
    <svg width="118" height="122" viewBox="0 0 118 122" fill="none" aria-hidden="true">
      <defs>
        <pattern id="idGrid" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#dce9e2" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="116" height="120" rx="10" fill="#f3f8f5" stroke="#b8d4c4" strokeWidth="1.5" />
      <rect x="2" y="2" width="114" height="118" rx="9" fill="url(#idGrid)" />
      {/* Tactical shoulder silhouette */}
      <path
        d="M20 119C21 96 36 86 59 86C82 86 97 96 98 119H20Z"
        fill="#0f4c31"
      />
      <path d="M46 88L59 101L72 88" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
      <line x1="59" y1="101" x2="59" y2="119" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
      {/* Epaulettes */}
      <rect x="24" y="96" width="14" height="5" rx="2" fill="#1b7a4e" stroke="#ffffff" strokeWidth="0.8" />
      <rect x="80" y="96" width="14" height="5" rx="2" fill="#1b7a4e" stroke="#ffffff" strokeWidth="0.8" />
      {/* Head / Emblem badge */}
      <circle cx="59" cy="52" r="24" fill="#ffffff" stroke="#0f4c31" strokeWidth="2.4" />
      <circle cx="59" cy="52" r="19" fill="#e7f3ec" />
      <text
        x="59"
        y="59"
        textAnchor="middle"
        fill="#0f4c31"
        fontSize="19"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="1"
      >
        {initials}
      </text>
      {/* Corner calibration marks */}
      <path d="M10 18V10H18" stroke="#0f4c31" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M108 18V10H100" stroke="#0f4c31" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SmartCardChipSvg() {
  return (
    <svg width="44" height="32" viewBox="0 0 44 32" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="42" height="30" rx="5" fill="#e6f2eb" stroke="#0f4c31" strokeWidth="1.4" />
      <line x1="15" y1="1" x2="15" y2="31" stroke="#0f4c31" strokeWidth="1.1" />
      <line x1="29" y1="1" x2="29" y2="31" stroke="#0f4c31" strokeWidth="1.1" />
      <line x1="1" y1="11" x2="15" y2="11" stroke="#0f4c31" strokeWidth="1.1" />
      <line x1="1" y1="21" x2="15" y2="21" stroke="#0f4c31" strokeWidth="1.1" />
      <line x1="29" y1="11" x2="43" y2="11" stroke="#0f4c31" strokeWidth="1.1" />
      <line x1="29" y1="21" x2="43" y2="21" stroke="#0f4c31" strokeWidth="1.1" />
      <rect x="18" y="9" width="8" height="14" rx="2" fill="#0f4c31" fillOpacity="0.16" stroke="#0f4c31" strokeWidth="1" />
    </svg>
  );
}

function OfficialStampSvg() {
  return (
    <svg width="58" height="58" viewBox="0 0 58 58" fill="none" aria-hidden="true" className="mil-official-seal">
      <circle cx="29" cy="29" r="26" stroke="#0f4c31" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.55" />
      <circle cx="29" cy="29" r="20" stroke="#0f4c31" strokeWidth="1.2" opacity="0.55" />
      <path d="M29 15L38 19V28C38 34.2 34.2 38.8 29 41C23.8 38.8 20 34.2 20 28V19L29 15Z" stroke="#0f4c31" strokeWidth="1.5" fill="#e8f3ec" opacity="0.7" />
      <path d="M25 29L28 32L33.5 25.5" stroke="#0f4c31" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TacticalBarcode({ code }) {
  const str = String(code || 'AS20260001');
  const bars = [];
  for (let i = 0; i < 38; i++) {
    const ch = str.charCodeAt(i % str.length);
    const w = ((ch + i * 7) % 3) + 1;
    bars.push({ x: i * 5.2, w });
  }
  return (
    <svg width="198" height="30" viewBox="0 0 198 30" aria-hidden="true">
      {bars.map((b, idx) => (
        <rect key={idx} x={b.x} y="0" width={b.w} height="30" fill="#0f2419" opacity={idx % 2 === 0 ? 0.92 : 0.72} />
      ))}
    </svg>
  );
}

export default function SoldierIdCardModal({ soldier, onClose }) {
  const { t } = useI18n();
  if (!soldier) return null;

  const initials = `${(soldier.FirstName || 'A')[0]}${(soldier.LastName || 'S')[0]}`.toUpperCase();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="mil-id-card" onClick={(e) => e.stopPropagation()}>
        {/* Official Green Header with Subtle Security Guilloché Pattern */}
        <div className="mil-id-banner">
          <svg className="mil-banner-pattern" viewBox="0 0 780 76" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 38 Q 195 4, 390 38 T 780 38" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" fill="none" />
            <path d="M0 52 Q 195 18, 390 52 T 780 52" stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" fill="none" />
            <path d="M0 24 Q 195 -10, 390 24 T 780 24" stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" fill="none" />
          </svg>
          <div className="inline-row" style={{ position: 'relative', zIndex: 1 }}>
            <BrandLogo size={34} inverted />
            <div>
              <div className="mil-id-org">{t('id.org')}</div>
              <div className="mil-id-sub">{t('id.sub')}</div>
            </div>
          </div>
          <div className="inline-row" style={{ position: 'relative', zIndex: 1 }}>
            <span className="mil-clearance-pill">{soldier.ClearanceLevel || 'CONFIDENTIAL'}</span>
            <button type="button" className="alert-close" style={{ color: '#ffffff' }} onClick={onClose} aria-label={t('common.close')}>×</button>
          </div>
        </div>

        <div className="mil-id-body">
          {/* Left Identity Column */}
          <div className="mil-id-left">
            <SoldierPortraitSvg initials={initials} />

            <div className="mil-rank-row">
              <RankInsigniaSvg rankCode={soldier.RankCode} />
              <div>
                <div className="mil-callsign-label">CALLSIGN</div>
                <div className="mil-callsign">{soldier.Callsign || 'ASK-01'}</div>
              </div>
            </div>

            <div className="mil-chip-row">
              <SmartCardChipSvg />
              <div className="blood-pill">{t('id.blood', { type: soldier.BloodType || 'O+' })}</div>
            </div>

            <div style={{ marginTop: 10 }}>
              <StatusBadge status={soldier.Status} />
            </div>

            <div className="mil-barcode-box">
              <TacticalBarcode code={soldier.ServiceNumber} />
              <div className="mil-serial">{soldier.ServiceNumber}</div>
            </div>
          </div>

          {/* Right Dossier Column */}
          <div className="mil-id-right">
            <div className="mil-name-block">
              <div>
                <div className="mil-rank-line">{t(`rank.${soldier.RankCode}`)} ({soldier.RankCode})</div>
                <h2 className="mil-fullname">{soldier.FirstName} {soldier.LastName}</h2>
                <div className="mil-unit-line">
                  <strong>{soldier.UnitCode}</strong> — {soldier.UnitName} {soldier.UnitCity ? `(${soldier.UnitCity})` : ''}
                </div>
              </div>
              <OfficialStampSvg />
            </div>

            <div className="mil-fields-grid">
              <div className="mil-field">
                <span>{t('id.sn')}</span>
                <strong><code>{soldier.ServiceNumber}</code></strong>
              </div>
              <div className="mil-field">
                <span>{t('id.specialty')}</span>
                <strong>{t(`spec.${soldier.Specialty}`)}</strong>
              </div>
              <div className="mil-field">
                <span>{t('id.birth')}</span>
                <strong>{soldier.BirthDate || '-'} · {soldier.BirthCity || '-'}</strong>
              </div>
              <div className="mil-field">
                <span>{t('id.enlistment')}</span>
                <strong>{soldier.EnlistmentDate || '-'}</strong>
              </div>
              <div className="mil-field mil-field-full">
                <span>{t('id.weapon')}</span>
                <strong>{soldier.WeaponQualification || '-'}</strong>
              </div>
              <div className="mil-field mil-field-full">
                <span>{t('id.emergency')}</span>
                <strong>{soldier.EmergencyContact || '-'}</strong>
              </div>
              <div className="mil-field mil-field-full">
                <span>{t('id.notes')}</span>
                <strong>{soldier.ServiceNotes || '-'}</strong>
              </div>
            </div>

            <div className="mil-id-footer">
              <span>{t('id.registeredBy')}: <strong>{soldier.RegisteredByName || 'Registrar'}</strong></span>
              <Badge tone="green">{t('id.docNo')}: ID-{String(soldier.SoldierID).padStart(5, '0')}</Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
