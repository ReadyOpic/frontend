import { useState } from 'react'
import { getSavedTheme, saveTheme } from '../utils/theme.js'

// 다크 모드 켜짐 여부와 바꾸는 함수. 바꾸면 바로 화면에 적용하고 저장한다.
export default function useDarkMode() {
  const [darkMode, setDarkMode] = useState(() => getSavedTheme() === 'dark')

  const changeDarkMode = (next) => {
    setDarkMode(next)
    saveTheme(next ? 'dark' : 'light')
  }

  return [darkMode, changeDarkMode]
}
