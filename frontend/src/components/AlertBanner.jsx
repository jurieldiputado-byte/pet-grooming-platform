import { AlertIcon, CheckIcon, CloseIcon } from './Icons'

function AlertBanner({ variant = 'info', children, onClose, className = '' }) {
  if (!children) return null

  const icon =
    variant === 'success' ? (
      <CheckIcon size={18} />
    ) : (
      <AlertIcon size={18} />
    )

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`pc-alert pc-alert--${variant} ${className}`.trim()}
    >
      <div className="pc-alert-content">
        <span style={{ display: 'inline-flex', marginTop: '1px', flexShrink: 0 }}>
          {icon}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      </div>

      {onClose && (
        <button
          type="button"
          className="pc-alert-close"
          onClick={onClose}
          aria-label="Dismiss message"
        >
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  )
}

export default AlertBanner
