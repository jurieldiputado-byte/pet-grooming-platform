import { Link } from 'react-router-dom'

function StatCard({
  label,
  value,
  description,
  icon,
  tone = 'sage',
  to,
  valueColor,
}) {
  const content = (
    <>
      <div className="pc-stat-top">
        <span className="pc-stat-label">{label}</span>
        {icon && (
          <span className={`pc-stat-icon pc-stat-icon--${tone}`}>
            {icon}
          </span>
        )}
      </div>

      <p
        className="pc-stat-value"
        style={valueColor ? { color: valueColor } : undefined}
      >
        {value}
      </p>

      {description && <p className="pc-stat-desc">{description}</p>}
    </>
  )

  if (to) {
    return (
      <Link to={to} className="pc-stat-card pc-stat-card--interactive">
        {content}
      </Link>
    )
  }

  return <div className="pc-stat-card">{content}</div>
}

export default StatCard
