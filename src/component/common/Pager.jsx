import Button from './Button.jsx'
import '../../styles/common/Pager.scss'

/** 이전 / 다음 쪽 넘기기. page는 0부터 센다. 한 쪽뿐이면 보이지 않는다. */
export default function Pager({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null

  return (
    <nav className="pager" aria-label="쪽 넘기기">
      <Button size="small" onClick={() => onChange(page - 1)} disabled={page === 0}>이전</Button>
      <span aria-live="polite">{page + 1} / {pageCount}</span>
      <Button size="small" onClick={() => onChange(page + 1)} disabled={page === pageCount - 1}>다음</Button>
    </nav>
  )
}
