import Apis from './Api.js'

/** 듣기: 녹음 파일을 blob으로 받는다 (오디오 자체라 ResponseData로 감싸져 있지 않다). */
export const findAudioBlob = async (answerId) => {
  const res = await Apis.get(`/audio/${answerId}`, { responseType: 'blob' })
  return res.data
}
