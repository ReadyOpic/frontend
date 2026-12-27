import Apis from './Api.js'

/** 오답노트: 아직 외우지 않은 표현 목록, 자주 틀린 순 (type: 'TENSE' | 'PLURAL' | 'AWKWARD', null이면 전체) */
export const findMistakes = async (type = null) => {
  const res = await Apis.post('/mistake/list', { type })
  return res.data.data
}

/** 복습 카드를 뒤집었을 때: 복습 횟수 +1 */
export const reviewMistake = async (mistakeNoteId) => {
  await Apis.post('/mistake/review', { mistakeNoteId })
}

/** 외웠어요: 목록에서 빠진다 (다음 시험에서 또 틀리면 다시 올라온다) */
export const memorizeMistake = async (mistakeNoteId) => {
  await Apis.post('/mistake/memorize', { mistakeNoteId })
}
