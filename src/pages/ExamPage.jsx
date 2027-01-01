import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { submitAnswer } from '../apis/exam.js'
import { useRecorder } from '../hooks/useRecorder.js'
import { useSpeech } from '../hooks/useSpeech.js'
import Button from '../component/common/Button.jsx'
import Toggle from '../component/common/Toggle.jsx'
import BottomBar from '../component/layout/BottomBar.jsx'
import SampleAnswer from '../component/common/SampleAnswer.jsx'
import TopicChip from '../component/exam/TopicChip.jsx'
import InstantFeedback from '../component/feedback/InstantFeedback.jsx'
import { formatSeconds } from '../utils/format.js'
import '../styles/pages/ExamPage.scss'

// "문제마다 피드백" 스위치 상태를 기억해서 다음 시험에도 그대로 쓴다.
const INSTANT_FEEDBACK_KEY = 'opic.instantFeedback'

export default function ExamPage() {
  const { state: exam } = useLocation()
  const navigate = useNavigate()
  const { recording, seconds, start, stop } = useRecorder()
  const { speak, cancel, speaking } = useSpeech()

  const [index, setIndex] = useState(exam?.startIndex ?? 0) // 이어하기면 다음에 풀 문제부터
  const [recorded, setRecorded] = useState(null) // 이번 문제의 WAV
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [instantFeedback, setInstantFeedback] = useState(() => localStorage.getItem(INSTANT_FEEDBACK_KEY) === 'true')
  const [feedbackAnswerId, setFeedbackAnswerId] = useState(null) // 피드백을 보여주는 중인 답변
  const [feedbackAudio, setFeedbackAudio] = useState(null) // 그 답변의 내 녹음 (브라우저에 있는 WAV를 그대로 쓴다)

  const question = exam?.questions[index]
  const total = exam?.questions.length ?? 0
  const isLast = index === total - 1
  const showingFeedback = feedbackAnswerId != null

  // 문제가 바뀔 때마다 읽어준다.
  useEffect(() => {
    if (question) speak(question.content, 'en-US')
  }, [question, speak])

  if (!exam) return <Navigate to="/" replace />

  const changeInstantFeedback = (checked) => {
    setInstantFeedback(checked)
    localStorage.setItem(INSTANT_FEEDBACK_KEY, String(checked))
  }

  const toggleRecording = async () => {
    setError('')
    try {
      if (recording) {
        setRecorded(await stop())
      } else {
        cancel()
        setRecorded(null)
        await start()
      }
    } catch (e) {
      setError('마이크를 사용할 수 없습니다: ' + e.message)
    }
  }

  // 피드백을 닫고 이번 문제의 녹음을 비운다.
  const resetAnswer = () => {
    setFeedbackAnswerId(null)
    setFeedbackAudio(null)
    setRecorded(null)
  }

  // 다음 문제로 (마지막 문제면 결과 화면으로)
  const goNext = () => {
    stop().catch(() => {}) // 마이크 권한을 기다리는 중에 건너뛰면 다음 문제에서 녹음이 시작되지 않게 취소한다
    resetAnswer()
    cancel()
    if (isLast) {
      navigate('/feedback', { replace: true, state: { examId: exam.examId } })
    } else {
      setIndex(index + 1)
      // 새로고침해도 이 문제부터 이어지게 위치를 라우터 state에 남긴다
      navigate('.', { replace: true, state: { ...exam, startIndex: index + 1 } })
    }
  }

  // 피드백을 보고 같은 문제를 다시 녹음 (다시 올리면 이전 답변을 덮어쓴다)
  const retry = resetAnswer

  const next = async () => {
    setError('')
    setSaving(true) // 녹음을 멈추고 변환하는 동안 버튼을 또 누르지 못하게 먼저 잠근다
    let wav = recorded
    let uploaded = null
    try {
      if (recording) {
        wav = await stop()
        setRecorded(wav) // 업로드가 실패해도 다시 누르면 이 녹음을 올린다
      }
      if (!wav && !window.confirm('녹음하지 않았습니다. 이 문제를 건너뛸까요?')) {
        setSaving(false)
        return
      }
      if (wav) uploaded = await submitAnswer(exam.examId, question.questionId, wav)
    } catch (e) {
      setError('녹음 저장 실패: ' + e.message)
      setSaving(false)
      return
    }
    setSaving(false)

    // 스위치가 켜져 있으면 이 문제의 피드백을 먼저 보여준다.
    if (instantFeedback && uploaded) {
      cancel()
      setFeedbackAnswerId(uploaded.answerId)
      setFeedbackAudio(wav)
      return
    }
    goNext()
  }

  let nextLabel = 'Next'
  if (saving) nextLabel = '저장 중…'
  else if (isLast) nextLabel = '끝내기'

  return (
    <div className={`page exam ${exam.beginnerMode ? 'beginner' : ''}`}>
      <div className="exam-top">
        <div className="progress-box">{index + 1} / {total}</div>
        <TopicChip topic={exam.topic} />
      </div>

      <div className="instant-toggle">
        <Toggle
          checked={instantFeedback}
          onChange={changeInstantFeedback}
          disabled={saving}
          label="문제마다 피드백"
          description="켜면 답변을 올릴 때마다 그 문제의 피드백을 바로 보여줘요."
        />
      </div>

      <div className="question-card">
        <span className="tag">{question.type}</span>
        <p className="question-text">{question.content}</p>
        <Button variant="ghost" size="small" onClick={() => speak(question.content, 'en-US')} disabled={recording}>
          {speaking ? '읽는 중…' : '🔊 문제 다시 듣기'}
        </Button>
      </div>

      {showingFeedback ? (
        <InstantFeedback answerId={feedbackAnswerId} audio={feedbackAudio} />
      ) : (
        <>
          {exam.beginnerMode && <SampleAnswer key={question.questionId} text={question.sampleAnswer} />}

          <div className="record-status">
            {recording && <span className="rec-dot">● 녹음 중 {formatSeconds(seconds)}</span>}
            {!recording && recorded && <span>녹음 완료 ({formatSeconds(seconds)}) · 다시 누르면 새로 녹음</span>}
            {error && <p className="error">{error}</p>}
          </div>
        </>
      )}

      <BottomBar className="row">
        {showingFeedback ? (
          <>
            <Button size="large" onClick={retry}>다시 녹음</Button>
            <Button variant="primary" size="large" onClick={goNext}>
              {isLast ? '결과 보기' : '다음 문제'}
            </Button>
          </>
        ) : (
          <>
            <Button variant={recording ? 'danger' : 'primary'} size="large" onClick={toggleRecording} disabled={saving}>
              {recording ? '녹음 정지' : 'Recording'}
            </Button>
            <Button size="large" onClick={next} disabled={saving}>
              {nextLabel}
            </Button>
          </>
        )}
      </BottomBar>
    </div>
  )
}
