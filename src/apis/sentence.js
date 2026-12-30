import Apis from './Api.js'

/** 문장 연습 시작: 예문 5개 [{ sentenceId, korean, english, alternatives: [정답으로 인정하는 다른 어순],
 *  expressions, prepositions: [{ expression, meaning, explanation }] }]
 *  topics: 고른 주제 code 배열 (비어 있으면 전체에서 랜덤), beginnerMode: 더 짧고 쉬운 문장 */
export const startSentencePractice = async (beginnerMode = false, topics = []) => {
  const res = await Apis.post('/sentences', { beginnerMode, topics })
  return res.data.data
}

/** 녹음의 단어별 피드백. english: 조각을 맞춘 문장 (다른 어순으로 맞췄으면 그 문장)
 *  { transcript, words: [{ word, status, heard, feedback }], feedback } */
export const analyzeSentence = async (sentenceId, english, wavBlob) => {
  const form = new FormData()
  form.append('sentenceId', sentenceId)
  form.append('english', english)
  form.append('audio', wavBlob, `s${sentenceId}.wav`)
  const res = await Apis.post('/sentences/feedback', form)
  return res.data.data
}

/** 마이페이지: 피드백을 받은 문장 연습 목록 (최신순) */
export const findSentencePractices = async () => {
  const res = await Apis.get('/sentences/history')
  return res.data.data
}

/** 문장 연습 상세: { ..., sentences: [{ sentenceId, korean, english, expressions, prepositions, feedback }] } (녹음하지 않은 문장은 feedback이 null) */
export const findSentencePractice = async (practiceId) => {
  const res = await Apis.post('/sentences/detail', { practiceId })
  return res.data.data
}

/** 듣기: 저장된 녹음 파일을 blob으로 받는다 */
export const findSentenceAudioBlob = async (sentenceId) => {
  const res = await Apis.post('/sentences/audio', { sentenceId }, { responseType: 'blob' })
  return res.data
}
