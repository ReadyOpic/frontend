import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { findHistory } from '../apis/history.js'
import { findMyInfo, logout } from '../apis/auth.js'
import { findSentencePractices } from '../apis/sentence.js'
import Button from '../component/common/Button.jsx'
import PageHeader from '../component/layout/PageHeader.jsx'
import { formatDateTime } from '../utils/format.js'
import { clearTokens } from '../utils/auth.js'
import '../styles/pages/MistakePage.scss' // 탭 모양(mistake-tab)을 같이 쓴다
import '../styles/pages/MyPage.scss'

const TABS = [{ key: 'exam', label: '모의고사' }, { key: 'sentence', label: '하루 5문장' }]

export default function MyPage() {
  const navigate = useNavigate()
  const tab = useLocation().state?.tab ?? 'exam' // 상세 화면에서 돌아와도 보던 탭이 열리게 라우터 state에 둔다
  const [exams, setExams] = useState(null)
  const [practices, setPractices] = useState(null) // 하루 5문장 연습
  const [error, setError] = useState('')
  const [me, setMe] = useState(null)

  useEffect(() => {
    findHistory().then(setExams).catch((e) => setError(e.message))
    findSentencePractices().then(setPractices).catch((e) => setError(e.message))
    findMyInfo().then(setMe).catch(() => {})
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      // 서버 로그아웃이 실패해도(이미 만료 등) 이 브라우저의 토큰은 지운다.
    }
    clearTokens()
    navigate('/login', { replace: true })
  }

  return (
    <div className="page mypage">
      <PageHeader backTo="/" backLabel="← 처음으로" title="마이페이지" />

      <div className="me-box">
        {me?.imageUrl && <img className="me-image" src={me.imageUrl} alt="" referrerPolicy="no-referrer" />}
        <span className="me-name">{me ? `${me.nickname ?? '사용자'} 님` : ''}</span>
        <Button size="small" variant="ghost" onClick={handleLogout}>로그아웃</Button>
      </div>

      <button className="mistake-link" onClick={() => navigate('/mistake')}>
        <strong>오답노트</strong>
        <span>틀린 표현 모아 보고 복습하기 →</span>
      </button>

      <div className="mistake-filter mypage-tabs" role="group" aria-label="연습 기록">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={`mistake-tab ${tab === key ? 'active' : ''}`}
            aria-pressed={tab === key}
            onClick={() => navigate('.', { replace: true, state: { tab: key } })}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {tab === 'exam' && exams?.length === 0 && <p className="muted">아직 끝낸 회차가 없습니다.</p>}
      {tab === 'sentence' && practices?.length === 0 && <p className="muted">아직 피드백을 받은 문장 연습이 없습니다.</p>}

      <div className="round-list">
        {tab === 'exam' && exams?.map((exam) => (
          <button key={exam.examId} className="round-btn" onClick={() => navigate('/history', { state: { examId: exam.examId } })}>
            <span className="round-no">{exam.roundNumber}회차</span>
            <span className="round-date">{formatDateTime(exam.startedTime)}</span>
            {exam.beginnerMode && <span className="round-badge">초보자</span>}
            {exam.topic && <span className="round-badge">{exam.topic}</span>}
            {exam.estimatedLevel && <span className="round-level">{exam.estimatedLevel}</span>}
          </button>
        ))}
        {tab === 'sentence' && practices?.map((practice) => (
          <button
            key={practice.practiceId}
            className="round-btn"
            onClick={() => navigate('/sentence/history', { state: { practiceId: practice.practiceId } })}
          >
            <span className="round-date">{formatDateTime(practice.startedTime)}</span>
            {practice.beginnerMode && <span className="round-badge">초보자</span>}
            {practice.topic && <span className="round-badge">{practice.topic}</span>}
            <span className="round-level">{practice.recordedCount} / {practice.sentenceCount} 문장</span>
          </button>
        ))}
      </div>
    </div>
  )
}
