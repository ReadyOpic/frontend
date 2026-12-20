import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/global.scss'
import { applyTheme, getSavedTheme } from './utils/theme.js'

// 첫 화면이 그려지기 전에 저장된 테마를 붙여서 깜빡임을 막는다
applyTheme(getSavedTheme())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
