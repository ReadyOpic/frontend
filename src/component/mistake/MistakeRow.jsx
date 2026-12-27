import MistakeType from './MistakeType.jsx'
import { TYPE_LABEL } from '../../utils/highlight.js'
import '../../styles/components/MistakeRow.scss'

/** 오답노트 목록의 한 줄. 평소에는 한 줄로 접혀 있고, 누르면 고친 표현과 설명이 펼쳐진다. */
export default function MistakeRow({ note, open, onToggle }) {
  const type = note.type.toLowerCase()

  return (
    <li className={`mistake-row ${open ? 'open' : ''}`}>
      <button type="button" className="mistake-row-head" aria-expanded={open} onClick={onToggle}>
        <i className={`mistake-dot ${type}`} role="img" aria-label={TYPE_LABEL[note.type]} />
        <span className="mistake-row-text" lang="en">
          {note.original} <span className="mistake-row-fix">→ {note.correction}</span>
        </span>
        <span className="mistake-row-count">{note.mistakeCount}번</span>
      </button>

      {open && (
        <div className="mistake-row-body">
          <p className="mistake-row-correction" lang="en">{note.correction}</p>
          {note.explanation && <p>{note.explanation}</p>}
          <p className="mistake-row-sentence" lang="en">“{note.sentence}”</p>
          <p className="mistake-row-meta">
            <MistakeType type={note.type} />
            {note.reviewCount > 0 ? `복습 ${note.reviewCount}번` : '아직 복습하지 않았어요'}
          </p>
        </div>
      )}
    </li>
  )
}
