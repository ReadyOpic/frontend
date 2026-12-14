import { useCallback, useEffect, useRef, useState } from 'react'

const langOf = (voice) => voice.lang.replace('_', '-').toLowerCase()

/**
 * 읽을 음성을 고른다.
 * 한국어(ko-KR)는 "Google 한국어"로 고정하고, 없으면 같은 언어의 다른 음성으로 대신한다.
 * 다른 언어는 같은 언어의 첫 음성을 쓴다.
 */
const pickVoice = (voices, lang) => {
  const same = voices.filter((v) => langOf(v).startsWith(lang.slice(0, 2).toLowerCase()))
  if (lang.toLowerCase() === 'ko-kr') {
    const google = same.find((v) => v.name.toLowerCase().includes('google'))
    if (google) return google
  }
  return same.find((v) => langOf(v) === lang.toLowerCase()) ?? same[0]
}

/** 브라우저 내장 TTS(speechSynthesis)로 문제와 피드백을 읽어준다. */
export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const startedRef = useRef(false) // 이 훅이 읽기를 시작한 적이 있는지

  const cancel = useCallback(() => {
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [])

  const speak = useCallback((text, lang = 'en-US') => {
    if (!text) return
    const synth = window.speechSynthesis
    synth.cancel()
    startedRef.current = true
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang
    utter.rate = lang.startsWith('en') ? 0.95 : 1.05
    const voice = pickVoice(synth.getVoices(), lang)
    if (voice) utter.voice = voice
    utter.onstart = () => setSpeaking(true)
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    synth.speak(utter)
  }, [])

  // 화면을 떠나면 읽기를 멈춘다. 읽기를 시작한 적이 없는 훅(예: 예시 답안 듣기 버튼)이
  // 사라질 때는 다른 곳에서 읽는 중인 문제 음성을 끊지 않는다.
  useEffect(() => () => {
    if (startedRef.current) window.speechSynthesis.cancel()
  }, [])

  return { speak, cancel, speaking }
}
