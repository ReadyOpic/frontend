import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { completeOnce } from '../apis/exam.js'
import { useSpeech } from '../hooks/useSpeech.js'
import AnswerDetail from '../component/feedback/AnswerDetail.jsx'
import Button from '../component/common/Button.jsx'
import Spinner from '../component/common/Spinner.jsx'
import BottomBar from '../component/layout/BottomBar.jsx'
import CenteredPage from '../component/layout/CenteredPage.jsx'
import '../styles/pages/FeedbackPage.scss'

export default function FeedbackPage() {
  // 회차 id는 URL이 아니라 라우터 state로 받는다 (새로고침해도 유지된다).
  const examId = useLocation().state?.examId
  const navigate = useNavigate()
  const { speak, cancel, speaking } = useSpeech()
  const [feedback, setFeedback] = useState(null)
  const [error, setError] = useState('')
  const [openQuestion, setOpenQuestion] = useState(null)

  const mountedRef = useRef(true)

  const load = () => {
    if (!examId) return
    setError('')
    completeOnce(examId)
      .then((data) => {
        if (!mountedRef.current) return // 기다리다 화면을 떠났으면 읽어 주지 않는다
        setFeedback(data)
        speak(spokenSummary(data), 'ko-KR')
      })
      .catch((e) => setError(e.message))
  }

  useEffect(() => {
    mountedRef.current = true
    load()
    return () => {
      mountedRef.current = false
    }
  }, [examId]) // eslint-disable-line react-hooks/exhaustive-deps

  const goHome = () => {
    cancel()
    navigate('/')
  }

  // 주소를 직접 입력해 들어와서 회차 정보가 없으면 처음 화면으로 보낸다.
  if (!examId) return <Navigate to="/" replace />

  if (error) {
    return (
      <CenteredPage>
        <p className="error">피드백을 받지 못했습니다: {error}</p>
        <div className="row">
          <Button variant="primary" onClick={load}>다시 시도</Button>
          <Button onClick={goHome}>돌아가기</Button>
        </div>
      </CenteredPage>
    )
  }

  if (!feedback) {
    return (
      <CenteredPage>
        <Spinner />
        <p>답변을 분석하고 종합 피드백을 만들고 있어요… (1~2분 걸릴 수 있어요)</p>
      </CenteredPage>
    )
  }

  return (
    <div className={`page feedback ${feedback.beginnerMode ? 'beginner' : ''}`}>
      <header className="feedback-header">
        <h2>{feedback.roundNumber}회차 피드백</h2>
        {feedback.beginnerMode && <div className="level">초보자 모드</div>}
        {feedback.estimatedLevel && <div className="level">예상 등급 <strong>{feedback.estimatedLevel}</strong></div>}
      </header>

      <section className="card">
        <div className="card-title">
          <h3>종합 피드백</h3>
          <Button variant="ghost" size="small" onClick={() => (speaking ? cancel() : speak(spokenSummary(feedback), 'ko-KR'))}>
            {speaking ? '■ 멈추기' : '🔊 듣기'}
          </Button>
        </div>
        <p className="pre">{feedback.overallFeedback}</p>
      </section>

      <section className="card">
        <h3>문제별 피드백</h3>
        {feedback.answers.map((a) => (
          <div key={a.questionId} className="accordion">
            <button className="accordion-head" onClick={() => setOpenQuestion(openQuestion === a.questionId ? null : a.questionId)}>
              <span>Q{a.orderNumber}. {a.questionType}</span>
              <span>{a.score != null ? `${a.score}점` : '-'}</span>
            </button>
            {openQuestion === a.questionId && <AnswerDetail answer={a} />}
          </div>
        ))}
      </section>

      <BottomBar>
        <Button variant="primary" size="large" onClick={goHome}>돌아가기</Button>
      </BottomBar>
    </div>
  )
}

// 종합 피드백을 읽어 줄 문장 (등급이 없으면 피드백만 읽는다)
function spokenSummary(feedback) {
  if (!feedback.estimatedLevel) return feedback.overallFeedback
  return `예상 등급은 ${feedback.estimatedLevel} 입니다. ${feedback.overallFeedback}`
}
