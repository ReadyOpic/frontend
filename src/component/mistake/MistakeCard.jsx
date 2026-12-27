import MistakeType from './MistakeType.jsx'
import '../../styles/components/MistakeCard.scss'

/**
 * 복습 카드 한 장. 앞면은 내가 말한 원래 표현, 뒷면은 고친 표현과 예문.
 * 카드를 누르면 onFlip을 부른다. 보이지 않는 면은 화면 낭독기도 읽지 않게 한다.
 */
export default function MistakeCard({ note, flipped, onFlip }) {
  return (
    <button type="button" className={`mistake-card ${flipped ? 'flipped' : ''}`} onClick={onFlip}>
      <span className="mistake-face front" aria-hidden={flipped}>
        <MistakeType type={note.type} />
        <strong className="mistake-expression" lang="en">{note.original}</strong>
        <span className="mistake-hint">어떻게 고치면 좋을까요? 눌러서 확인해 보세요.</span>
      </span>

      <span className="mistake-face back" aria-hidden={!flipped}>
        <span className="mistake-before" lang="en">{note.original}</span>
        <strong className="mistake-expression" lang="en">{note.correction}</strong>
        {note.explanation && <span>{note.explanation}</span>}
        <span className="mistake-example">
          <small>내가 말한 문장</small>
          <span lang="en">{note.sentence}</span>
          <small>문제</small>
          <span lang="en">{note.question}</span>
        </span>
      </span>
    </button>
  )
}
