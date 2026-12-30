import { useRef, useState } from 'react'
import { findClosestAnswer, shuffleIndexes } from '../../utils/sentence.js'
import '../../styles/components/WordPuzzle.scss'

const DRAG_START_PX = 6   // 이만큼 움직이기 전까지는 끌기가 아니라 누르기로 본다
const DROP_MARGIN_PX = 24 // 손가락에 가려 문장 칸을 조금 벗어나 놓아도 받아 준다
const ROW_GAP_PX = 4      // 줄 사이 간격의 절반. 줄 사이에 놓으면 가까운 줄로 본다

/**
 * 단어 조각 맞추기: 아래 보기의 조각을 마우스나 손가락으로 끌어 위 문장 칸에 놓는다.
 * 문장 칸의 조각은 왼쪽부터 붙고, 조각 사이에 놓으면 뒤 조각이 한 칸씩 밀린다. 보기의 나머지 조각은 움직이지 않는다.
 * 끌지 않고 누르기만 해도 된다 (보기의 조각을 누르면 문장 끝으로, 놓은 조각을 누르면 다시 보기로).
 * answers: 정답으로 인정하는 문장들 (단어는 모두 같고 순서만 다르다. 첫 번째가 대표 정답)
 * solved: 끝났는지 (null이면 맞추는 중, 'correct': 맞춤, 'shown': 정답 보기), onSolved(맞춘 문장)
 * 문장이 바뀌면 key를 바꿔 새로 시작한다.
 */
export default function WordPuzzle({ answers, solved, onSolved }) {
  const answerWords = answers.map((answer) => answer.split(' '))
  const words = answerWords[0] // 조각은 대표 정답의 단어로 만든다
  const [order] = useState(() => shuffleIndexes(words.length)) // 보기에 놓인 조각 순서
  const [placed, setPlaced] = useState([]) // 문장 칸에 놓인 조각 번호 (왼쪽부터)
  const [drag, setDrag] = useState(null) // 끄는 중인 조각 { piece, x, y, at: 놓일 자리 (-1이면 문장 칸 밖) }
  const answerRef = useRef(null)
  const pointerRef = useRef(null) // 누른 위치 { id, piece, x, y }
  const draggedRef = useRef(false) // 끌어다 놓은 직후 따라오는 click은 무시한다

  const check = (pieces) => findClosestAnswer(pieces.map((piece) => words[piece]), answerWords)

  const sentence = solved === 'shown' ? words.map((_, i) => i) : placed
  const filled = sentence.length === words.length
  const matched = filled ? check(sentence).matched : 0 // 앞에서부터 맞은 조각 수

  const update = (next) => {
    setPlaced(next)
    if (next.length < words.length) return
    const { answer, matched: count } = check(next)
    if (count === words.length) onSolved(answer.join(' '))
  }

  const without = (piece) => placed.filter((p) => p !== piece)

  // at번째 자리에 끼워 넣기. 뒤의 조각들은 한 칸씩 밀린다. (at은 이 조각을 뺀 나머지 기준)
  const insert = (piece, at) => update(without(piece).toSpliced(at, 0, piece))

  const takeBack = (piece) => update(without(piece))

  // 놓을 자리: 포인터보다 앞(윗줄이거나 같은 줄의 왼쪽)에 있는 조각 수. 문장 칸에서 너무 멀면 -1
  const findPosition = (x, y, piece) => {
    const box = answerRef.current.getBoundingClientRect()
    if (x < box.left - DROP_MARGIN_PX || x > box.right + DROP_MARGIN_PX
      || y < box.top - DROP_MARGIN_PX || y > box.bottom + DROP_MARGIN_PX) return -1
    return without(piece).filter((p) => {
      const rect = answerRef.current.querySelector(`[data-piece="${p}"]`).getBoundingClientRect()
      if (y > rect.bottom + ROW_GAP_PX) return true
      return y >= rect.top - ROW_GAP_PX && x > rect.left + rect.width / 2
    }).length
  }

  const onPointerDown = (e, piece) => {
    if (pointerRef.current || e.button !== 0) return // 두 번째 손가락은 무시한다
    draggedRef.current = false
    pointerRef.current = { id: e.pointerId, piece, x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    const start = pointerRef.current
    if (start?.id !== e.pointerId) return
    const x = e.clientX - start.x
    const y = e.clientY - start.y
    if (!draggedRef.current && Math.hypot(x, y) < DRAG_START_PX) return
    draggedRef.current = true
    setDrag({ piece: start.piece, x, y, at: findPosition(e.clientX, e.clientY, start.piece) })
  }

  const endDrag = (e, dropped) => {
    const start = pointerRef.current
    if (start?.id !== e.pointerId) return
    pointerRef.current = null
    setDrag(null)
    if (!dropped || !draggedRef.current) return
    const at = findPosition(e.clientX, e.clientY, start.piece)
    if (at >= 0) insert(start.piece, at)
    else if (placed.includes(start.piece)) takeBack(start.piece)
  }

  const onClick = (e, piece) => {
    if (draggedRef.current && e.detail !== 0) return // detail 0은 키보드로 누른 것
    if (placed.includes(piece)) takeBack(piece)
    else insert(piece, placed.length)
  }

  const renderPiece = (piece, className = '') => {
    const dragging = drag?.piece === piece
    return (
      <button
        key={piece}
        type="button"
        data-piece={piece}
        className={`word-piece ${className} ${dragging ? 'dragging' : ''}`}
        style={dragging ? { transform: `translate(${drag.x}px, ${drag.y}px)` } : undefined}
        disabled={!!solved}
        onPointerDown={(e) => onPointerDown(e, piece)}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e, true)}
        onPointerCancel={(e) => endDrag(e, false)}
        onClick={(e) => onClick(e, piece)}
      >
        {words[piece]}
      </button>
    )
  }

  // 끄는 동안 끼워질 자리에 세로 막대를 보여 준다
  const others = drag ? without(drag.piece) : []
  const dropBefore = drag?.at >= 0 ? others[drag.at] : undefined
  const dropAfter = drag?.at >= 0 && drag.at === others.length ? others.at(-1) : undefined

  const answerClass = (piece, i) => {
    if (piece === dropBefore) return 'drop-before'
    if (piece === dropAfter) return 'drop-after'
    if (!filled || i > matched) return ''
    return i < matched ? 'correct' : 'wrong' // 처음 틀린 자리만 빨갛게. 그 뒤는 아직 판단하지 않는다
  }

  let hint = '조각을 위로 끌어다 놓으세요. 눌러도 돼요.'
  if (filled) hint = `${matched > 0 ? '초록 조각까지 맞았어요. ' : ''}빨간 조각 자리에 올 단어를 찾아보세요.`

  return (
    <div className="word-puzzle">
      <div className={`word-answer ${solved ? 'solved' : ''} ${drag?.at >= 0 ? 'over' : ''}`} ref={answerRef} lang="en">
        {/* 단어를 모두 놓았을 때의 높이를 미리 잡아 둔다. 조각을 놓아 줄이 늘어도 아래 보기가 밀리지 않는다. */}
        <div className="word-row word-ghost" aria-hidden="true">
          {order.map((piece) => <span key={piece} className="word-piece">{words[piece]}</span>)}
        </div>
        <div className="word-row">
          {sentence.map((piece, i) => renderPiece(piece, answerClass(piece, i)))}
        </div>
      </div>

      {!solved && (
        <>
          <p className="word-puzzle-hint" role="status">
            {hint}
          </p>
          <div className="word-row word-pool" lang="en">
            {order.map((piece) => (
              placed.includes(piece)
                ? <span key={piece} className="word-piece taken" aria-hidden="true">{words[piece]}</span>
                : renderPiece(piece)
            ))}
          </div>
        </>
      )}
    </div>
  )
}
