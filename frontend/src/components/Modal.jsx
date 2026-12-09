import { useEffect } from 'react'
import { CloseIcon } from './Icons'

function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
  disableBackdropClose = false,
  className = '',
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !disableBackdropClose && onClose) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, disableBackdropClose, onClose])

  if (!isOpen) return null

  return (
    <div
      className="pc-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !disableBackdropClose &&
          onClose
        ) {
          onClose()
        }
      }}
    >
      <div className={`pc-modal pc-modal--${size} ${className}`.trim()}>
        {(title || onClose) && (
          <div className="pc-modal-header">
            <div>
              {title && <h3 className="pc-modal-title">{title}</h3>}
              {subtitle && <p className="pc-modal-subtitle">{subtitle}</p>}
            </div>

            {onClose && (
              <button
                type="button"
                className="pc-modal-close"
                onClick={onClose}
                aria-label="Close modal"
              >
                <CloseIcon size={16} />
              </button>
            )}
          </div>
        )}

        <div className="pc-modal-body">{children}</div>

        {footer && <div className="pc-modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

export default Modal
