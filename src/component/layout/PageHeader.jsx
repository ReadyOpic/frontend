import { useNavigate } from 'react-router-dom'
import Button from '../common/Button.jsx'
import '../../styles/layout/PageHeader.scss'

/** 뒤로 가기 버튼 + 제목 */
export default function PageHeader({ backTo, backLabel, title }) {
  const navigate = useNavigate()
  return (
    <header className="page-header">
      <Button variant="ghost" onClick={() => navigate(backTo)}>{backLabel}</Button>
      <h2>{title}</h2>
    </header>
  )
}
