import { useEffect, useRef, useState } from 'react'
import Button from '../common/Button.jsx'
import Modal from '../common/Modal.jsx'

const PLAY_ERROR_MESSAGE = '녹음을 재생할 수 없습니다.\n잠시 후 다시 시도해 주세요.'

/** 방금 녹음한 WAV blob을 듣는 버튼. 서버에서 다시 받지 않고 브라우저에 있는 것을 바로 재생한다. */
export default function RecordingPlayer({ audio }) {
  const [playing, setPlaying] = useState(false)
  const [playError, setPlayError] = useState('') // 재생 실패는 화면 대신 모달로 알린다
  const audioRef = useRef(null)

  // 녹음이 바뀌면 재생용 Audio를 새로 만들고, 화면을 떠나면 멈추고 blob URL을 해제한다.
  useEffect(() => {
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
    <>
      <Button variant="ghost" size="small" onClick={togglePlay}>
        {playing ? '■ 정지' : '▶ 내 녹음 듣기'}
      </Button>
      <Modal isOpen={!!playError} title="재생 실패" message={playError} onClose={() => setPlayError('')} />
    </>
  )
}
