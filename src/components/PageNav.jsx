export default function PageNav({ routes, current }) {
  const idx = routes.findIndex((r) => r.path === current)
  const prev = routes[idx - 1]
  const next = routes[idx + 1]
  return (
    <nav className="page-nav">
      {prev ? (
        <a href={`#${prev.path}`} className="page-nav__link">
          <small>← 前へ</small>
          <span>{prev.num} {prev.label}</span>
        </a>
      ) : <span />}
      {next && (
        <a href={`#${next.path}`} className="page-nav__link page-nav__link--next">
          <small>次へ →</small>
          <span>{next.num} {next.label}</span>
        </a>
      )}
    </nav>
  )
}
