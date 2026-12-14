import Apis, { API_BASE } from './Api.js'

/** 구글 로그인 시작 주소. 이 주소로 페이지를 이동하면 백엔드가 구글 로그인 화면으로 보낸다. */
export const GOOGLE_LOGIN_URL = `${API_BASE}/oauth2/authorization/google`

/** 로그인한 사용자 정보 (이름, 사진) */
export const findMyInfo = async () => {
  const res = await Apis.get('/users')
  return res.data.data
}

/** 로그아웃: 백엔드에 저장된 Refresh Token을 지운다. */
export const logout = async () => {
  await Apis.post('/logout')
}
