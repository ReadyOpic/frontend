import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { findExamDetail } from '../apis/history.js'
import { findAudioBlob } from '../apis/audio.js'
import AnswerDetail from '../component/feedback/AnswerDetail.jsx'
import Button from '../component/common/Button.jsx'
import Modal from '../component/common/Modal.jsx'
import Spinner from '../component/common/Spinner.jsx'
import CenteredPage from '../component/layout/CenteredPage.jsx'
import PageHeader from '../component/layout/PageHeader.jsx'
import { formatDateTime } from '../utils/format.js'
import '../styles/pages/ExamDetailPage.scss'

export default function ExamDetailPage() {
  // 회차 id는 URL이 아니라 라우터 state로 받는다 (새로고침해도 유지된다).
  const examId = useLocation().state?.examId
  const [detail, setDetail] = useState(null)
  const [selected, setSelected] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const [playError, setPlayError] = useState('') // 재생 실패는 화면 대신 모달로 알린다
  const audioRef = useRef(null)
  const audioUrlRef = useRef(null)
  const playIdRef = useRef(0)

  useEffect(() => {
    if (!examId) return
    findExamDetail(examId).then(setDetail).catch((e) => setError(e.message))
  }, [examId])

  // 재생을 멈추고 blob URL을 해제한다.
  const releaseAudio = () => {
    playIdRef.current += 1
    const audio = audioRef.current
    if (audio) {
      // blob URL을 해제하면 Audio가 error를 낼 수 있다. 버린 Audio의 이벤트는 받지 않는다.
      audio.onended = null
      audio.onerror = null
      audio.pause()
    }
    audioRef.current = null
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current)
      audioUrlRef.current = null
    }
  }

  const stopAudio = () => {
    releaseAudio()
    setPlaying(false)
  }

  // 화면을 떠나면 재생을 멈춘다.
  useEffect(() => () => releaseAudio(), [])

  const select = (answer) => {
    stopAudio()
    setSelected(answer)
  }

  const showPlayError = () => {
    stopAudio()
    setPlayError('녹음을 재생할 수 없습니다.\n잠시 후 다시 시도해 주세요.')
  }

  const togglePlay = async () => {
    if (playing) return stopAudio()
    releaseAudio()
    const playId = playIdRef.current
    setPlaying(true)
    try {
      const blob = await findAudioBlob(selected.answerId)
      if (playId !== playIdRef.current) return // 받는 동안 정지/다른 문제 선택됨
      const url = URL.createObjectURL(blob)
      audioUrlRef.current = url
      const audio = new Audio(url)
      audio.onended = () => stopAudio()
      audio.onerror = () => showPlayError()
      audioRef.current = audio
      await audio.play()
    } catch {
      if (playId !== playIdRef.current) return
      showPlayError()
    }
  }

  // 주소를 직접 입력해 들어와서 회차 정보가 없으면 마이페이지로 보낸다.
  if (!examId) return <Navigate to="/mypage" replace />
  if (error && !detail) return <CenteredPage><p className="error">{error}</p></CenteredPage>
  if (!detail) return <CenteredPage><Spinner /></CenteredPage>

  const topicSuffix = detail.topic ? ` · ${detail.topic}` : ''
  const title = `${detail.roundNumber}회차 · ${formatDateTime(detail.startedTime)}${topicSuffix}`

  return (
    <div className={`page detail ${detail.beginnerMode ? 'beginner' : ''}`}>
      <PageHeader backTo="/mypage" backLabel="← 마이페이지" title={title} />

      <section className="detail-summary">
        <h3>종합 피드백</h3>
        {detail.estimatedLevel && <p className="detail-level">예상 등급 <strong>{detail.estimatedLevel}</strong></p>}
        <p className="pre">{detail.overallFeedback || '종합 피드백이 없습니다.'}</p>
      </section>

      <div className="question-grid">
        {detail.answers.map((a) => (
          <button
            key={a.questionId}
            className={`q-btn ${selected?.questionId === a.questionId ? 'active' : ''} ${a.answerId ? '' : 'empty'}`}
            onClick={() => select(a)}
          >
            {a.orderNumber}
          </button>
        ))}
      </div>

      <div className="detail-body">
        {selected ? <AnswerDetail answer={selected} /> : <p className="muted">문제 번호를 눌러 보세요.</p>}
      </div>

      <Button variant="primary" corner onClick={togglePlay} disabled={!selected?.answerId}>
        {playing ? '■ 정지' : '▶ 듣기'}
      </Button>

      <Modal
        isOpen={!!playError}
        title="재생 실패"
        message={playError}
        onClose={() => setPlayError('')}
      />
    </div>
  )
}
