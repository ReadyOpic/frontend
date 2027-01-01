import { useCallback, useEffect, useRef, useState } from 'react'

const TARGET_SAMPLE_RATE = 16000

/**
 * 마이크 녹음. 브라우저 MediaRecorder는 webm으로 녹음하는데,
 * Gemini가 확실히 지원하는 WAV(16kHz, mono, 16bit)로 바꿔서 돌려준다.
 */
export function useRecorder() {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const startingRef = useRef(false) // 마이크 권한을 기다리는 중 (버튼을 두 번 눌러도 한 번만 켠다)
  const cancelledRef = useRef(false) // 마이크 권한을 기다리는 동안 stop을 불렀는지
  const mountedRef = useRef(true)

  const cleanup = useCallback(() => {
    clearInterval(timerRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(async () => {
    cancelledRef.current = false // 권한을 기다리는 중에 다시 누르면 취소를 되돌린다
    if (startingRef.current) return
    startingRef.current = true
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current || cancelledRef.current) {
        // 권한을 기다리는 동안 화면을 떠났거나 다음 문제로 넘어갔으면 마이크를 바로 끈다
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      streamRef.current = stream
      chunksRef.current = []
      const recorder = new MediaRecorder(stream)
      recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data)
      recorder.start()
      recorderRef.current = recorder
      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
      setRecording(true)
    } catch (e) {
      cleanup()
      if (cancelledRef.current) return // 이미 넘어갔으면 오류도 알리지 않는다
      throw e
    } finally {
      startingRef.current = false
    }
  }, [cleanup])

  /** 녹음을 멈추고 WAV Blob을 돌려준다. 녹음 중이 아니면 null. 마이크 권한을 기다리는 중이면 녹음을 시작하지 않게 취소한다. */
  const stop = useCallback(() => {
    if (startingRef.current) cancelledRef.current = true
    const recorder = recorderRef.current
    if (!recorder || recorder.state === 'inactive') return Promise.resolve(null)
    return new Promise((resolve, reject) => {
      recorder.onstop = async () => {
        cleanup()
        setRecording(false)
        recorderRef.current = null
        try {
          const raw = new Blob(chunksRef.current, { type: recorder.mimeType })
          resolve(await toWav(raw))
        } catch (e) {
          reject(e)
        }
      }
      recorder.stop()
    })
  }, [cleanup])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
      cleanup()
    }
  }, [cleanup])

  return { recording, seconds, start, stop }
}

async function toWav(blob) {
  const arrayBuffer = await blob.arrayBuffer()
  const ctx = new AudioContext()
  const decoded = await ctx.decodeAudioData(arrayBuffer)
  await ctx.close()

  const length = Math.ceil(decoded.duration * TARGET_SAMPLE_RATE)
  const offline = new OfflineAudioContext(1, Math.max(length, 1), TARGET_SAMPLE_RATE)
  const source = offline.createBufferSource()
  source.buffer = decoded
  source.connect(offline.destination)
  source.start()
  const rendered = await offline.startRendering()
  return encodeWav(rendered.getChannelData(0), TARGET_SAMPLE_RATE)
}

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const writeString = (offset, s) => [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)))

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeString(36, 'data')
  view.setUint32(40, samples.length * 2, true)

  let offset = 44
  for (const s of samples) {
    const v = Math.max(-1, Math.min(1, s))
    view.setInt16(offset, v < 0 ? v * 0x8000 : v * 0x7fff, true)
    offset += 2
  }
  return new Blob([view], { type: 'audio/wav' })
}
