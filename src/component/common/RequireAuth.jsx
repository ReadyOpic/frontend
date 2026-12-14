import { Navigate } from 'react-router-dom'
import { isLoggedIn } from '../../utils/auth.js'

/** 로그인해야 볼 수 있는 화면. 토큰이 없으면 로그인 화면으로 보낸다. */
export default function RequireAuth({ children }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />
  }
  return children
}
