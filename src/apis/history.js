import Apis from './Api.js'

/** 마이페이지: 끝난 회차 목록 */
export const findHistory = async () => {
  const res = await Apis.get('/history')
  return res.data.data
}

/** 회차 상세: 문제별 답변과 피드백 */
export const findSessionDetail = async (sessionId) => {
  const res = await Apis.get(`/history/${sessionId}`)
  return res.data.data
}
