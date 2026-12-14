import React from 'react';
import { useI18n } from '../i18n/I18nContext';

export function Badge({ tone = 'gray', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  const { t } = useI18n();
  const toneMap = {
    DRAFT: 'gray',
    PENDING: 'warn',
    APPROVED: 'info',
    REJECTED: 'danger',
    PLANNED: 'info',
    DISPATCHED: 'info',
    IN_TRANSIT: 'warn',
    DELIVERED: 'green',
    CANCELLED: 'gray',
    RECALLED: 'danger',
    ACTIVE: 'green',
    DEPLOYED: 'info',
    ON_LEAVE: 'warn',
    DISCHARGED: 'danger'
  };
  return <Badge tone={toneMap[status] || 'gray'}>{t(`status.${status}`)}</Badge>;
}

export function PriorityBadge({ priority }) {
  const { t } = useI18n();
  const toneMap = {
    ROUTINE: 'gray',
    PRIORITY: 'info',
    URGENT: 'warn',
    EMERGENCY: 'danger'
  };
  return <Badge tone={toneMap[priority] || 'gray'}>{t(`prio.${priority}`)}</Badge>;
}

export function CategoryBadge({ category }) {
  const { t } = useI18n();
  const toneMap = {
    AIRCRAFT: 'info',
    TANK: 'green',
    AMMUNITION: 'danger'
  };
  return <Badge tone={toneMap[category] || 'gray'}>{t(`cat.${category}`)}</Badge>;
}

export function AlertBanner({ alert, onClose }) {
  const { t } = useI18n();
  if (!alert) return null;
  return (
    <div className={`alert alert-${alert.type || 'info'}`} role="alert">
      <span>{alert.message}</span>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label={t('common.close')}>
          ×
        </button>
      )}
    </div>
  );
}

export function Modal({ open, title, onClose, children, footer }) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="alert-close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
