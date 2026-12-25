import { useSpeech } from '../../hooks/useSpeech.js'
import Button from './Button.jsx'
import '../../styles/components/SampleAnswer.scss'

/**
 * 초보자 모드의 영어 예시 답안.
 * 본문에 " / "로 표시된 곳이 쉬어 가는 자리다. 눈에 띄게 보여 주고, 듣기 버튼은 "/"를 빼고 읽어 준다.
 */
export default function SampleAnswer({ text, className = '' }) {
  const { speak, cancel, speaking } = useSpeech()
  if (!text) return null

  // 24/7, and/or처럼 단어 안에 붙은 /는 쉬는 표시가 아니다
  const parts = text.split(/\s\/|\/\s/).map((p) => p.trim()).filter(Boolean)
  const plain = parts.join(' ')

  return (
    <div className={`sample-answer ${className}`.trim()}>
      <div className="sample-head">
        <h4>예시 답안</h4>
        <Button variant="ghost" size="small" onClick={() => (speaking ? cancel() : speak(plain, 'en-US'))}>
          {speaking ? '■ 멈추기' : '🔊 예시 듣기'}
        </Button>
      </div>
      <p className="sample-text" lang="en">
        {parts.map((p, i) => (
          <span key={i}>
            {p}
            {i < parts.length - 1 && <span className="pause-mark" aria-label="쉬는 곳"> / </span>}
          </span>
        ))}
      </p>
      <p className="sample-hint">/ 표시는 쉬어 가면 자연스러운 곳이에요.</p>
    </div>
  )
}
