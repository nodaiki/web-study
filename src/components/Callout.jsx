const ICONS = { tip: '💡', warn: '⚠️', info: 'ℹ️', try: '🧪' }
const LABELS = { tip: 'ポイント', warn: '注意', info: 'メモ', try: 'やってみよう' }

export default function Callout({ type = 'tip', title, children }) {
  return (
    <div className={`callout callout--${type}`}>
      <div className="callout__icon">{ICONS[type]}</div>
      <div>
        <strong className="callout__title">{title || LABELS[type]}</strong>
        <div className="callout__body">{children}</div>
      </div>
    </div>
  )
}
