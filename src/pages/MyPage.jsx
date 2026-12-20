import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { findHistory } from '../apis/history.js'
import { findMyInfo, logout } from '../apis/auth.js'
import Button from '../component/common/Button.jsx'
import PageHeader from '../component/layout/PageHeader.jsx'
import { formatDateTime } from '../utils/format.js'
import { clearTokens } from '../utils/auth.js'
import '../styles/pages/MyPage.scss'

export default function MyPage() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState(null)
  const [error, setError] = useState('')
  const [me, setMe] = useState(null)

  useEffect(() => {
    findHistory().then(setSessions).catch((e) => setError(e.message))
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

      {error && <p className="error">{error}</p>}
      {sessions?.length === 0 && <p className="muted">아직 끝낸 회차가 없습니다.</p>}

      <div className="round-list">
        {sessions?.map((s) => (
          <button key={s.sessionId} className="round-btn" onClick={() => navigate('/history', { state: { sessionId: s.sessionId } })}>
            <span className="round-no">{s.roundNo}회차</span>
            <span className="round-date">{formatDateTime(s.startedAt)}</span>
            {s.beginnerMode && <span className="round-badge">초보자</span>}
            {s.topic && <span className="round-badge">{s.topic}</span>}
            {s.estimatedLevel && <span className="round-level">{s.estimatedLevel}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}
