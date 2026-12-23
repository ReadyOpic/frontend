import { useEffect, useRef, useState } from 'react'
import Button from '../common/Button.jsx'
import Modal from '../common/Modal.jsx'
import Spinner from '../common/Spinner.jsx'
import AnswerDetail from './AnswerDetail.jsx'
import { useAnswerFeedback } from '../../hooks/useAnswerFeedback.js'
import '../../styles/components/InstantFeedback.scss'

const PLAY_ERROR_MESSAGE = '녹음을 재생할 수 없습니다.\n잠시 후 다시 시도해 주세요.'

/**
 * 시험 중 "문제마다 피드백": 방금 올린 답변의 분석이 끝나면 그 문제의 피드백을 보여준다.
 * audio: 방금 녹음한 WAV blob. 서버에서 다시 받지 않고 브라우저에 있는 것을 바로 재생한다.
 */
export default function InstantFeedback({ answerId, audio }) {
  const { feedback, loading, timedOut, error } = useAnswerFeedback(answerId)
  const [playing, setPlaying] = useState(false)
  const [playError, setPlayError] = useState('') // 재생 실패는 화면 대신 모달로 알린다
  const audioRef = useRef(null)

  // 녹음이 바뀌면 재생용 Audio를 새로 만들고, 화면을 떠나면 멈추고 blob URL을 해제한다.
  useEffect(() => {
    if (!audio) return
    const url = URL.createObjectURL(audio)
    const player = new Audio(url)
    player.onended = () => setPlaying(false)
    player.onerror = () => {
      setPlaying(false)
      setPlayError(PLAY_ERROR_MESSAGE)
    }
    audioRef.current = player
    return () => {
      // blob URL을 해제하면 미리 읽던 Audio가 error를 낸다. 버린 Audio의 이벤트는 받지 않는다.
      // (개발 모드 StrictMode는 effect를 한 번 정리했다 다시 실행하므로, 이게 없으면 녹음 직후 "재생 실패"가 매번 뜬다)
      player.onended = null
      player.onerror = null
      player.pause()
      audioRef.current = null
      URL.revokeObjectURL(url)
      setPlaying(false)
    }
  }, [audio])

  const togglePlay = async () => {
    const player = audioRef.current
    if (!player) return
    if (playing) {
      player.pause()
      player.currentTime = 0
      setPlaying(false)
      return
    }
    try {
      setPlaying(true)
      await player.play()
    } catch {
      setPlaying(false)
      setPlayError(PLAY_ERROR_MESSAGE)
    }
  }

  return (
    <div className="instant-feedback">
      {audio && (
        <div className="instant-feedback-play">
          <Button variant="ghost" size="small" onClick={togglePlay}>
            {playing ? '■ 정지' : '▶ 내 녹음 듣기'}
          </Button>
        </div>
      )}
      {loading && (
        <div className="instant-feedback-loading">
          <Spinner />
          <p className="muted">이 문제의 피드백을 만드는 중이에요… (보통 몇 초~10초)</p>
        </div>
      )}
      {timedOut && <p className="muted">분석이 오래 걸리고 있어요. 시험이 끝난 뒤 결과 화면에서 볼 수 있어요.</p>}
      {error && <p className="error">피드백을 불러오지 못했습니다: {error}</p>}
      {!loading && !timedOut && feedback && <AnswerDetail answer={feedback} />}

      <Modal isOpen={!!playError} title="재생 실패" message={playError} onClose={() => setPlayError('')} />
    </div>
  )
}
