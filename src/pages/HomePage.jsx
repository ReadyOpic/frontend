import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deleteUnfinishedExams, getTopics, getUnfinishedExam, startExam } from '../apis/exam.js'
import { startSentencePractice } from '../apis/sentence.js'
import Button from '../component/common/Button.jsx'
import Modal from '../component/common/Modal.jsx'
import Spinner from '../component/common/Spinner.jsx'
import Toggle from '../component/common/Toggle.jsx'
import TopicPicker from '../component/common/TopicPicker.jsx'
import DarkModeToggle from '../component/common/DarkModeToggle.jsx'
import BottomBar from '../component/layout/BottomBar.jsx'
import CenteredPage from '../component/layout/CenteredPage.jsx'
import ExamSkeleton from '../component/exam/ExamSkeleton.jsx'
import '../styles/pages/HomePage.scss'

export default function HomePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false) // 문제를 만드는 중 (시험 화면 모양의 스켈레톤을 띄운다)
  const [error, setError] = useState('')
  const [beginnerMode, setBeginnerMode] = useState(false)
  const [sentenceMode, setSentenceMode] = useState(false) // 문장연습 (시험 대신 하루 5문장)
  const [unfinished, setUnfinished] = useState(null) // 중간에 나온 회차 (있으면 이어하기 모달을 띄운다)
  const [topics, setTopics] = useState([])           // 주제별 연습 모드 선택지
  const [selectedTopics, setSelectedTopics] = useState([]) // 고른 주제 code들 (비어 있으면 전체/랜덤)

  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    getTopics().then(setTopics).catch(() => {}) // 못 불러와도 전체/랜덤으로는 시작할 수 있다
  }, [])

  // 시작: 중간에 나온 회차가 있으면 먼저 물어보고, 없으면 바로 새 회차를 만든다.
  const start = async () => {
    setLoading(true)
    setError('')
    try {
      const found = await getUnfinishedExam()
      if (found) {
        setUnfinished(found)
        setLoading(false)
        return
      }
      await startNew()
    } catch (e) {
      showError(e)
    }
  }

  // 문장연습: 고른 주제로 예문 5개를 만들어 문장 연습 화면으로 간다. 진행 중인 시험은 건드리지 않는다.
  const startSentences = async () => {
    setLoading(true)
    setError('')
    setCreating(true)
    try {
      const sentences = await startSentencePractice(beginnerMode, selectedTopics)
      if (!mountedRef.current) return
      const topic = selectedTopics.map((code) => topics.find((t) => t.code === code).label).join(', ')
      navigate('/sentence', { state: { sentences, topic, beginnerMode, startIndex: 0 } })
    } catch (e) {
      showError(e)
    }
  }

  // 실패하면 고른 모드와 주제를 그대로 둔 채 시작 화면으로 돌아온다.
  const showError = (e) => {
    setError(e.message)
    setLoading(false)
    setCreating(false)
  }

  // 기다리는 동안 다른 화면으로 떠났으면 시험을 만들거나 시험 화면으로 옮기지 않는다.
  // (이미 만들어진 시험은 다음에 시작을 누르면 이어하기로 나온다)
  const startNew = async () => {
    if (!mountedRef.current) return
    setCreating(true)
    const exam = await startExam(beginnerMode, selectedTopics)
    if (!mountedRef.current) return
    navigate('/exam', { state: exam })
  }

  // 이어하기: 그 회차의 모드(초보자/일반)와 녹음한 답변을 그대로 두고 다음 문제부터
  const resume = () => {
    const exam = unfinished
    setUnfinished(null)
    if (exam.startIndex >= exam.questions.length) {
      // 모든 문제를 녹음하고 결과를 보기 전에 나온 경우: 바로 결과 화면으로
      navigate('/feedback', { state: { examId: exam.examId } })
    } else {
      navigate('/exam', { state: exam })
    }
  }

  // 새로 하기: 끝내지 않은 회차를 지우고 새로 시작
  const discardAndStart = async () => {
    setUnfinished(null)
    setLoading(true)
    setError('')
    try {
      await deleteUnfinishedExams()
      await startNew()
    } catch (e) {
      showError(e)
    }
  }

  const closeModal = () => setUnfinished(null)

  if (creating && sentenceMode) {
    return (
      <CenteredPage>
        <Spinner />
        <p className="muted">AI가 문장 5개를 만들고 있어요…</p>
      </CenteredPage>
    )
  }
  if (creating) return <ExamSkeleton beginnerMode={beginnerMode} />

  return (
    <div className={`page home ${beginnerMode ? 'beginner' : ''}`}>
      <div className="home-hero">
        <h1>OPIc 연습</h1>
        <p>문제 10개에 영어로 답하면 AI가 문장과 목소리 톤을 피드백해 드려요.</p>
        <div className="mode-toggle">
          <Toggle
            checked={beginnerMode}
            onChange={setBeginnerMode}
            disabled={loading}
            label="초보자 모드"
            description={sentenceMode
              ? '더 짧고 쉬운 문장으로 연습해요.'
              : '영어 예시 답안을 보고 따라 읽으며 발음 · 톤 · 끊어 읽기를 연습해요.'}
          />
          <Toggle
            checked={sentenceMode}
            onChange={setSentenceMode}
            disabled={loading}
            label="문장연습"
            description="하루 5문장, 한국어를 보고 단어 조각을 맞춘 뒤 소리 내어 말해요."
          />
        </div>
        <TopicPicker
          topics={topics}
          value={selectedTopics}
          onChange={setSelectedTopics}
          disabled={loading}
          itemLabel={sentenceMode ? '문장 5개' : '문제 10개'}
        />

        {error && <p className="error">{error}</p>}
      </div>

      <BottomBar>
        <Button variant="primary" size="large" onClick={sentenceMode ? startSentences : start} disabled={loading}>
          {loading ? '확인 중…' : '시작'}
        </Button>
      </BottomBar>

      <DarkModeToggle />

      <Button corner className="corner-top-mobile" onClick={() => navigate('/mypage')}>마이페이지</Button>

      <Modal
        isOpen={unfinished != null}
        title="이어서 하시겠습니까?"
        message={unfinished && unfinishedMessage(unfinished)}
        confirmLabel="이어하기"
        onConfirm={resume}
        cancelLabel="새로 하기"
        onCancel={discardAndStart}
        onClose={closeModal}
      />
    </div>
  )
}

// "초보자 모드로 10문제 중 3문제까지 녹음한 시험이 있어요." 같은 안내 문구
function unfinishedMessage(exam) {
  const mode = (exam.beginnerMode ? '초보자 모드' : '일반 모드') + (exam.topic ? ` · ${exam.topic}` : '')
  const total = exam.questions.length
  const progress = exam.answeredCount > 0
    ? `${total}문제 중 ${exam.answeredCount}문제를 녹음한`
    : '아직 녹음하지 않은'
  return `${mode}로 ${progress} 시험이 있어요.\n새로 하기를 누르면 이 시험은 지워져요.`
}
