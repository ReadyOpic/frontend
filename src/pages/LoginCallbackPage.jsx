import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Spinner from '../component/common/Spinner.jsx'
import CenteredPage from '../component/layout/CenteredPage.jsx'
import { saveTokens } from '../utils/auth.js'

/**
 * 구글 로그인 후 백엔드가 보내는 화면: /login/callback#accessToken=...&refreshToken=...
 * 토큰은 # 뒤에 있어서 서버로 다시 전송되지 않는다. 저장한 뒤 주소에서 지우고 처음 화면으로 간다.
 */
export default function LoginCallbackPage() {
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1))
    const accessToken = params.get('accessToken')
    const refreshToken = params.get('refreshToken')
    const accessTokenExpiresIn = params.get('accessTokenExpiresIn')

    if (!accessToken || !refreshToken) {
      setFailed(true)
      navigate('/login?error=1', { replace: true })
      return
    }
    saveTokens({ accessToken, refreshToken, accessTokenExpiresIn })
    navigate('/', { replace: true }) // replace: 토큰이 붙은 주소를 방문 기록에 남기지 않는다
  }, [navigate])

  return <CenteredPage>{failed ? null : <Spinner />}</CenteredPage>
}
