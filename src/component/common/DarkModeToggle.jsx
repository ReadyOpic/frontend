import useDarkMode from '../../hooks/useDarkMode.js'
import Toggle from './Toggle.jsx'
import '../../styles/components/DarkModeToggle.scss'

/** 시작 화면의 다크 모드 스위치. 설정은 기기에 저장되어 모든 화면에 적용된다. */
export default function DarkModeToggle() {
  const [darkMode, setDarkMode] = useDarkMode()

  return (
    <div className="dark-mode-toggle">
      <Toggle checked={darkMode} onChange={setDarkMode} label="다크 모드" />
    </div>
  )
}
