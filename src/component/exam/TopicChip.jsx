import { useEffect, useRef, useState } from 'react'
import '../../styles/components/TopicChip.scss'

/**
 * 이 시험에서 고른 주제를 보여 주는 칩.
 * topic: 서버가 주는 주제 이름. 여러 개면 "공원 가기, 쇼핑하기"처럼 온다 (고르지 않았으면 null → 전체 주제)
 * 좁은 화면에서는 이름을 줄여 보여 주고, 누르면 고른 주제가 모두 보인다.
 */
export default function TopicChip({ topic }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  // 바깥을 누르거나 Esc를 누르면 닫는다.
  useEffect(() => {
    if (!open) return
    const closeOutside = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    const closeOnEsc = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEsc)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEsc)
    }
  }, [open])

  if (!topic) return <span className="exam-topic-chip all">전체 주제</span>

  const names = topic.split(', ')

  return (
    <div className="exam-topic" ref={wrapRef}>
      <button
        type="button"
        className="exam-topic-chip"
        aria-expanded={open}
        aria-label={`선택한 주제: ${topic}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="exam-topic-name">{names[0]}</span>
        {names.length > 1 && <span className="exam-topic-more">외 {names.length - 1}개</span>}
      </button>

      {open && (
        <div className="exam-topic-popover">
          <strong>선택한 주제</strong>
          <ul>
            {names.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}
