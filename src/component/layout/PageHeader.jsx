import { useNavigate } from 'react-router-dom'
import Button from '../common/Button.jsx'
import '../../styles/layout/PageHeader.scss'

/** 뒤로 가기 버튼 + 제목. backState: 돌아갈 화면에 넘길 라우터 state (필요할 때만) */
export default function PageHeader({ backTo, backState, backLabel, title }) {
  const navigate = useNavigate()
  return (
    <header className="page-header">
      <Button variant="ghost" onClick={() => navigate(backTo, { state: backState })}>{backLabel}</Button>
      <h2>{title}</h2>
    </header>
  )
}
