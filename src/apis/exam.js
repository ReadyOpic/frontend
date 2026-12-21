import Apis from './Api.js'

// 백엔드는 모든 응답을 { status, message, code, timestamp, data }로 감싸서 보낸다. 화면에는 data만 넘긴다.

/** 시작: 새 회차 + 문제 10개 (초보자 모드면 영어 예시 답안도 함께 온다)
 *  topics: 고른 주제 code 배열 (비어 있으면 전체/랜덤, 여러 개면 그 주제들 안에서 섞어 낸다) */
export const startExam = async (beginnerMode = false, topics = []) => {
  const res = await Apis.post('/exams', { beginnerMode, topics })
  return res.data.data
}

/** 주제별 연습 모드에서 고를 수 있는 주제 목록 [{ code, label }] */
export const getTopics = async () => {
  const res = await Apis.get('/exams/topics')
  return res.data.data
}

/** 시작 전 확인: 중간에 나온 회차가 있으면 이어서 풀 정보를, 없으면 null */
export const getUnfinishedExam = async () => {
  const res = await Apis.get('/exams/unfinished')
  return res.data.data
}

/** 새로 하기: 끝내지 않은 회차를 문제, 답변, 녹음 파일까지 모두 지운다 */
export const deleteUnfinishedExams = async () => {
  await Apis.delete('/exams/unfinished')
}

/** Next: 녹음 업로드 */
export const submitAnswer = async (examId, questionId, wavBlob) => {
  const form = new FormData()
  form.append('examId', examId)
  form.append('questionId', questionId)
  form.append('audio', wavBlob, `q${questionId}.wav`)
  const res = await Apis.post('/exams/answer', form)
  return res.data.data
}

/** 끝내기: 남은 분석을 기다리고 종합 피드백 생성 */
export const completeExam = async (examId) => {
  const res = await Apis.post('/exams/complete', { examId })
  return res.data.data
}

// 같은 회차에 complete 요청이 두 번 가지 않게 막는다 (React StrictMode 등).
const completing = new Map()
export const completeOnce = (examId) => {
  if (!completing.has(examId)) {
    const request = completeExam(examId).finally(() => {
      setTimeout(() => completing.delete(examId), 0)
    })
    completing.set(examId, request)
  }
  return completing.get(examId)
}

/** 문제마다 피드백: 답변 1개의 분석 결과 (status가 UPLOADED/ANALYZING이면 아직 분석 중) */
export const getAnswerFeedback = async (answerId) => {
  const res = await Apis.post('/exams/answer/feedback', { answerId })
  return res.data.data
}
