import { PawIcon } from './Icons'

function EmptyState({ icon, title, description, action }) {
  return (
    <div className="pc-empty">
      <div className="pc-empty-icon">
        {icon || <PawIcon size={24} />}
      </div>
      {title && <h3>{title}</h3>}
      {description && <p>{description}</p>}
      {action && <div style={{ marginTop: '6px' }}>{action}</div>}
    </div>
  )
}

export default EmptyState
