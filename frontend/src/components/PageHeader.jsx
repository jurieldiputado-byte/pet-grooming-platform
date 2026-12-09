function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="pc-page-header">
      <div>
        {eyebrow && <div className="pc-page-eyebrow">{eyebrow}</div>}
        <h1 className="pc-page-title">{title}</h1>
        {subtitle && <p className="pc-page-subtitle">{subtitle}</p>}
      </div>

      {actions && <div className="pc-page-actions">{actions}</div>}
    </div>
  )
}

export default PageHeader
