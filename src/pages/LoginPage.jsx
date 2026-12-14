import { Navigate, useSearchParams } from 'react-router-dom'
import { GOOGLE_LOGIN_URL } from '../apis/auth.js'
import Button from '../component/common/Button.jsx'
import { isLoggedIn } from '../utils/auth.js'
import '../styles/pages/LoginPage.scss'

export default function LoginPage() {
  const [searchParams] = useSearchParams()
  const failed = searchParams.get('error') !== null

  if (isLoggedIn()) {
    return <Navigate to="/" replace />
  }

  // 백엔드의 OAuth2 로그인 주소로 페이지 자체를 이동한다 (axios 요청이 아니다).
  const loginWithGoogle = () => {
    window.location.href = GOOGLE_LOGIN_URL
  }

  return (
    <div className="page login">
      <div className="login-hero">
        <h1>OPIc 연습</h1>
        <p>로그인하면 내 연습 기록을 언제든 다시 볼 수 있어요.</p>

        {failed && <p className="error">로그인에 실패했어요. 다시 시도해 주세요.</p>}

        <Button size="large" className="google-btn" onClick={loginWithGoogle}>
          <span className="google-mark" aria-hidden="true">G</span>
          Google로 로그인
        </Button>
      </div>
    </div>
  )
}
