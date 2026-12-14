// 로그인 토큰 보관. 참고 프로젝트(DevRace)처럼 sessionStorage에 둔다: 브라우저 탭을 닫으면 지워진다.

const KEYS = ['accessToken', 'refreshToken', 'expirationTime']

export const getAccessToken = () => sessionStorage.getItem('accessToken')
export const getRefreshToken = () => sessionStorage.getItem('refreshToken')

export const isLoggedIn = () => Boolean(getAccessToken() && getRefreshToken())

/** 백엔드 TokenResponse({ accessToken, refreshToken, accessTokenExpiresIn })를 저장한다. */
export const saveTokens = ({ accessToken, refreshToken, accessTokenExpiresIn }) => {
  sessionStorage.setItem('accessToken', accessToken)
  sessionStorage.setItem('refreshToken', refreshToken)
  sessionStorage.setItem('expirationTime', String(accessTokenExpiresIn))
}

export const clearTokens = () => KEYS.forEach((key) => sessionStorage.removeItem(key))

/** 로그인이 풀렸을 때: 토큰을 지우고 로그인 화면으로 보낸다. */
export const redirectToLogin = () => {
  clearTokens()
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}
