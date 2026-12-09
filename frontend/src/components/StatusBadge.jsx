const STATUS_VARIANT_MAP = {
  pending: 'pending',
  confirmed: 'confirmed',
  in_progress: 'in_progress',
  completed: 'completed',
  cancelled: 'cancelled',
  paid: 'paid',
  unpaid: 'unpaid',
  approved: 'approved',
  active: 'active',
  inactive: 'inactive',
  rejected: 'rejected',
  open: 'pending',
  replied: 'confirmed',
  resolved: 'resolved',
  answered: 'resolved',
  closed: 'neutral',
}

function formatStatusLabel(status) {
  if (!status) return 'Unknown'

  return String(status)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function StatusBadge({ status, label, showDot = true, className = '' }) {
  const normalized = String(status || '').toLowerCase()
  const variant = STATUS_VARIANT_MAP[normalized] || 'neutral'
  const text = label || formatStatusLabel(status)

  return (
    <span className={`pc-badge pc-badge--${variant} ${className}`.trim()}>
      {showDot && <span className="pc-badge-dot" aria-hidden="true" />}
      <span>{text}</span>
    </span>
  )
}

export default StatusBadge
