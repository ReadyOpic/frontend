import { useEffect, useState } from 'react'
import { getAnswerFeedback } from '../apis/exam.js'

const POLL_INTERVAL_MS = 1500
const TIMEOUT_MS = 3 * 60 * 1000 // 백엔드가 끝내기에서 기다리는 시간과 같게

const isPending = (status) => status === 'UPLOADED' || status === 'ANALYZING'

/**
 * 답변 1개의 분석이 끝날 때까지 반복 조회한다.
 * 분석은 업로드할 때 이미 시작되므로 여기서는 결과만 읽는다 (Gemini를 더 부르지 않음).
 * answerId가 null이면 아무것도 하지 않는다.
 */
export function useAnswerFeedback(answerId) {
  const [feedback, setFeedback] = useState(null)
  const [timedOut, setTimedOut] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setFeedback(null)
    setTimedOut(false)
    setError('')
    if (!answerId) return

    let stopped = false
    let timer = null
    const deadline = Date.now() + TIMEOUT_MS

    const poll = async () => {
      try {
        const data = await getAnswerFeedback(answerId)
        if (stopped) return
        setFeedback(data)
        if (!isPending(data.status)) return
      } catch (e) {
        if (stopped) return
        setError(e.message)
        return
      }
      if (Date.now() > deadline) {
        setTimedOut(true)
        return
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS)
    }
    poll()

    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [answerId])

  const loading = !!answerId && !error && !timedOut && (!feedback || isPending(feedback.status))
  return { feedback, loading, timedOut, error }
}
