import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { findMistakes, memorizeMistake, reviewMistake } from '../apis/mistake.js'
import Button from '../component/common/Button.jsx'
import Spinner from '../component/common/Spinner.jsx'
import BottomBar from '../component/layout/BottomBar.jsx'
import CenteredPage from '../component/layout/CenteredPage.jsx'
import PageHeader from '../component/layout/PageHeader.jsx'
import MistakeCard from '../component/mistake/MistakeCard.jsx'
import { REVIEW_SIZE } from '../utils/mistake.js'
import '../styles/pages/MistakeReviewPage.scss'

/** 오답노트 복습: 카드를 한 장씩 뒤집어 보고, 외운 표현은 목록에서 뺀다. 많아도 REVIEW_SIZE장씩 끊어서 본다. */
export default function MistakeReviewPage() {
  const type = useLocation().state?.type ?? null // 오답노트에서 고른 유형 (없으면 전체)
  const navigate = useNavigate()
  const [notes, setNotes] = useState(null)
  const [start, setStart] = useState(0) // 이번 묶음의 첫 카드 위치
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [reviewed, setReviewed] = useState(false) // 이 카드를 한 번이라도 뒤집었는지
  const [memorizedCount, setMemorizedCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    findMistakes(type).then(setNotes).catch((e) => setError(e.message))
  }, [type])

  const goList = () => navigate('/mistake')

  if (!notes) {
    return (
      <CenteredPage>
        {error ? <p className="error">{error}</p> : <Spinner />}
        {error && <Button onClick={goList}>오답노트로</Button>}
      </CenteredPage>
    )
  }

  const total = Math.min(REVIEW_SIZE, notes.length - start) // 이번 묶음의 카드 수
  const finished = index >= start + total
  const remaining = notes.length - start - total
  const note = notes[index]

  const flip = () => {
    setFlipped(!flipped)
    if (reviewed) return // 같은 카드를 여러 번 뒤집어도 복습은 한 번으로 센다
    setReviewed(true)
    reviewMistake(note.mistakeNoteId).catch(() => {}) // 횟수 기록에 실패해도 복습은 계속한다
  }

  const next = () => {
    setIndex(index + 1)
    setFlipped(false)
    setReviewed(false)
    setError('')
  }

  const memorize = async () => {
    setSaving(true)
    try {
      await memorizeMistake(note.mistakeNoteId)
      setMemorizedCount(memorizedCount + 1)
      next()
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  // 이어서 다음 묶음 복습
  const startNext = () => {
    setStart(index)
    setMemorizedCount(0)
  }

  if (finished) {
    return (
      <CenteredPage>
        <h2>{notes.length > 0 ? '복습을 마쳤어요!' : '복습할 표현이 없어요.'}</h2>
        {notes.length > 0 && <p className="muted">{total}개 중 {memorizedCount}개를 외웠어요.</p>}
        <div className="row">
          <Button variant={remaining > 0 ? undefined : 'primary'} onClick={goList}>오답노트로</Button>
          {remaining > 0 && (
            <Button variant="primary" onClick={startNext}>이어서 {Math.min(REVIEW_SIZE, remaining)}장 더</Button>
          )}
        </div>
      </CenteredPage>
    )
  }

  return (
    <div className="page mistake-review">
      <PageHeader backTo="/mistake" backLabel="← 오답노트" title={`복습 ${index - start + 1} / ${total}`} />

      {/* key: 다음 카드는 뒤집히는 동작 없이 앞면부터 보인다 (뒷면의 답이 미리 비치지 않게) */}
      <MistakeCard key={note.mistakeNoteId} note={note} flipped={flipped} onFlip={flip} />
      {error && <p className="error">{error}</p>}

      <BottomBar>
        {reviewed ? (
          <>
            <Button size="large" onClick={next} disabled={saving}>다음에 다시</Button>
            <Button variant="primary" size="large" onClick={memorize} disabled={saving}>외웠어요</Button>
          </>
        ) : (
          <Button variant="primary" size="large" onClick={flip}>뒤집기</Button>
        )}
      </BottomBar>
    </div>
  )
}
