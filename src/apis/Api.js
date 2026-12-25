import axios from 'axios'
import { getAccessToken, getRefreshToken, redirectToLogin, saveTokens } from '../utils/auth.js'

// 모든 API 호출이 함께 쓰는 axios 인스턴스.
// 백엔드(Spring Boot) 주소로 직접 요청한다. 다른 주소를 쓰려면 .env에 VITE_API_BASE를 적는다.
export const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080'

const Apis = axios.create({
  baseURL: API_BASE,
})

// 요청마다 Access Token을 Authorization 헤더에 붙인다.
Apis.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Access Token 재발급. 여러 요청이 동시에 만료돼도 재발급은 한 번만 한다.
let reissuing = null
const reissue = () => {
  if (!reissuing) {
    reissuing = axios
      .post(`${API_BASE}/reissue`, {
        accessToken: getAccessToken(),
        refreshToken: getRefreshToken(),
      })
      .then((res) => saveTokens(res.data.data))
      .finally(() => {
        reissuing = null
      })
  }
  return reissuing
}

// 오류 응답 body. 듣기(blob) 요청은 오류 JSON도 blob으로 오므로 풀어서 읽는다.
const readErrorData = async (error) => {
  const data = error.response?.data
  if (data instanceof Blob) {
    try {
      return JSON.parse(await data.text())
    } catch {
      return null
    }
  }
  return data
}

Apis.interceptors.response.use(
  (response) => response,
  async (error) => {
    const data = await readErrorData(error)
    const originalConfig = error.config

    if (error.response?.status === 401) {
      // Access Token 만료: 재발급 받고 원래 요청을 한 번만 다시 보낸다.
      if (data?.code === 'TOKEN_EXPIRED' && !originalConfig._retry) {
        originalConfig._retry = true
        try {
          await reissue()
          return Apis.request(originalConfig)
        } catch (e) {
          // 서버가 재발급을 거절했을 때만 로그아웃한다. 인터넷이 잠깐 끊긴 것이면 로그인을 유지한다.
          if (!e.response) return Promise.reject(new Error('서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'))
          redirectToLogin() // Refresh Token도 만료됐거나 로그아웃된 경우
        }
      } else {
        redirectToLogin() // 토큰이 없거나 잘못된 경우
      }
    }

    // 실패 응답: 백엔드 ResponseData의 message를 화면에 보여줄 오류 메시지로 쓴다.
    const message =
      data?.message ??
      (error.response ? `요청 실패 (${error.response.status})` : error.message)
    return Promise.reject(new Error(message))
  },
)

export default Apis
