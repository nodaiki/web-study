export default function PageHeader({ num, eyebrow, title, lead, children }) {
  return (
    <header className="page-header">
      <div className="page-header__eyebrow">
        <span className="page-header__num">{num}</span>
        <span>{eyebrow}</span>
      </div>
      <h1 className="page-header__title">{title}</h1>
      {lead && <p className="page-header__lead">{lead}</p>}
      {children}
    </header>
  )
}
