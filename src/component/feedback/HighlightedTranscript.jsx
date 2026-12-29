import { useEffect, useRef, useState } from 'react'
import { TYPE_LABEL } from '../../utils/highlight.js'
import '../../styles/components/HighlightedTranscript.scss'

const TIP_WIDTH = 280

/**
 * 내 답변 원문. 시제가 틀린 곳은 빨간색, 단복수가 틀린 곳은 파란색, 어색한 곳은 노란색으로 표시한다.
 * 표시한 곳에 마우스를 올리거나 누르면 고친 표현과 설명이 뜬다. (한 번 더 누르거나 바깥을 누르거나 Esc로 닫는다)
 * highlights: [{ type, start, end, correction, explanation }] 위치 순서. 어색한 문장 안에 시제나 단복수 오류가 들어 있을 수 있다.
 */
export default function HighlightedTranscript({ text, highlights = [] }) {
  const boxRef = useRef(null)
  const [hovered, setHovered] = useState(null) // { index, top, left }
  const [pinned, setPinned] = useState(null)
  const tip = hovered ?? pinned
  const isOpen = tip != null

  // 마우스가 올라가 있어도 닫히게 둘 다 비운다
  const close = () => {
    setPinned(null)
    setHovered(null)
  }

  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (e) => {
      if (!e.target.closest?.('.hl') || !boxRef.current?.contains(e.target)) setPinned(null)
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  if (!text || highlights.length === 0) return <p className="transcript">{text}</p>

  // 말풍선 위치: 표시한 곳 바로 아래. 여러 줄에 걸치면 마지막 줄 기준이고, 상자 밖으로 나가지 않게 한다.
  const tipAt = (index, element) => {
    const box = boxRef.current.getBoundingClientRect()
    const rects = element.getClientRects()
    const last = rects[rects.length - 1]
    const maxLeft = Math.max(0, box.width - TIP_WIDTH)
    return { index, top: last.bottom - box.top + 6, left: Math.min(Math.max(0, last.left - box.left), maxLeft) }
  }

  const toggle = (index, e) => {
    e.stopPropagation() // 어색한 문장 안의 시제나 단복수 오류를 눌렀을 때 바깥 문장까지 눌리지 않게
    if (pinned?.index === index) close()
    else setPinned(tipAt(index, e.currentTarget))
  }

  // 마우스가 올라간 곳 중 가장 안쪽 표시를 고른다. 터치는 누르기(onClick)로만 연다.
  const onPointerOver = (e) => {
    if (e.pointerType !== 'mouse') return
    const mark = e.target.closest('.hl')
    setHovered(mark ? tipAt(Number(mark.dataset.index), mark) : null)
  }

  const renderMark = (index, children) => {
    const { type } = highlights[index]
    return (
      <mark
        key={index}
        className={`hl ${type.toLowerCase()} ${tip?.index === index ? 'active' : ''}`}
        data-index={index}
        role="button"
        tabIndex={0}
        aria-expanded={tip?.index === index}
        onClick={(e) => toggle(index, e)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return
          e.preventDefault()
          toggle(index, e)
        }}
      >
        {children}
      </mark>
    )
  }

  const active = tip && highlights[tip.index]
  const types = Object.keys(TYPE_LABEL).filter((type) => highlights.some((h) => h.type === type))

  return (
    <>
      <div className="transcript-box" ref={boxRef} onPointerOver={onPointerOver} onPointerLeave={() => setHovered(null)}>
        <p className="transcript" lang="en">{renderRange(text, highlights, renderMark)}</p>
        {active && (
          <div className="hl-tip" role="status" style={{ top: tip.top, left: tip.left, maxWidth: TIP_WIDTH }}>
            <span className={`hl-type ${active.type.toLowerCase()}`}>{TYPE_LABEL[active.type]}</span>
            {active.correction && <strong lang="en">{active.correction}</strong>}
            {active.explanation && <p>{active.explanation}</p>}
          </div>
        )}
      </div>
      <p className="hl-legend">
        {types.map((type) => (
          <span key={type}><i className={`hl-dot ${type.toLowerCase()}`} />{TYPE_LABEL[type]}</span>
        ))}
        <span>표시된 곳을 누르면 설명이 나와요.</span>
      </p>
    </>
  )
}

// 원문을 [일반 글자, 표시, 일반 글자, ...]로 나눈다. 표시 안에 다른 표시가 들어 있으면 그 안도 같은 방법으로 나눈다.
function renderRange(text, highlights, renderMark) {
  let index = 0
  const render = (start, end) => {
    const nodes = []
    let cursor = start
    while (index < highlights.length && highlights[index].start < end) {
      const current = index
      const h = highlights[current]
      index += 1
      nodes.push(text.slice(cursor, h.start))
      nodes.push(renderMark(current, render(h.start, h.end)))
      cursor = h.end
    }
    nodes.push(text.slice(cursor, end))
    return nodes
  }
  return render(0, text.length)
}
