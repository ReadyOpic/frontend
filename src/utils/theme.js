// 라이트/다크 테마를 localStorage에 저장하고 <html data-theme>에 붙인다

const THEME_KEY = 'theme'

export const getSavedTheme = () => {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'dark' || saved === 'light') return saved
  // 저장한 적이 없으면 기기 설정을 따른다
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme
}

export const saveTheme = (theme) => {
  localStorage.setItem(THEME_KEY, theme)
  applyTheme(theme)
}
