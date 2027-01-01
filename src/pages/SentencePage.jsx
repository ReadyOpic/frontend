import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { analyzeSentence } from '../apis/sentence.js'
import { useRecorder } from '../hooks/useRecorder.js'
import { useSpeech } from '../hooks/useSpeech.js'
import Button from '../component/common/Button.jsx'
import Spinner from '../component/common/Spinner.jsx'
import BottomBar from '../component/layout/BottomBar.jsx'
import TopicChip from '../component/exam/TopicChip.jsx'
import RecordingPlayer from '../component/feedback/RecordingPlayer.jsx'
import ExpressionList from '../component/sentence/ExpressionList.jsx'
import WordFeedback from '../component/sentence/WordFeedback.jsx'
import WordPuzzle from '../component/sentence/WordPuzzle.jsx'
import { formatSeconds } from '../utils/format.js'
import '../styles/pages/ExamPage.scss'
import '../styles/pages/SentencePage.scss'

/** 하루 5문장 연습: 한국어 예문 → 단어 조각 맞추기 → 녹음 → 단어별 피드백. 피드백과 녹음은 마이페이지에 남는다. */
export default function SentencePage() {
  const { state: practice } = useLocation()
  const navigate = useNavigate()
  const { recording, seconds, start, stop } = useRecorder()
  const { speak, cancel, speaking } = useSpeech()

  const [index, setIndex] = useState(practice?.startIndex ?? 0)
  const [solved, setSolved] = useState(null) // 조각 맞추기가 끝났는지 ('correct': 맞춤, 'shown': 정답 보기)
  const [answer, setAnswer] = useState('') // 맞춘 영어 문장 (정답으로 인정하는 다른 어순일 수 있다)
  const [recorded, setRecorded] = useState(null) // 이번 문장의 WAV
  const [feedback, setFeedback] = useState(null)
  const [saving, setSaving] = useState(false) // 녹음을 멈추고 변환하는 중
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  // 표현 설명이 길면 결과가 화면 아래로 밀린다. 피드백이나 오류가 나오는 곳까지 내려 준다.
  const resultRef = useRef(null)
  useEffect(() => {
    if (analyzing || feedback || error) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [analyzing, feedback, error])

  if (!practice) return <Navigate to="/" replace />

  const { sentences } = practice
  const pageClass = `page sentence ${practice.beginnerMode ? 'beginner' : ''}`

  if (index >= sentences.length) {
    return (
      <div className={pageClass}>
        <h2 className="sentence-done">오늘의 {sentences.length}문장을 마쳤어요!</h2>
        <ol className="sentence-list">
          {sentences.map((s) => (
            <li key={s.sentenceId}>
              <span>{s.korean}</span>
              <strong lang="en">{s.english}</strong>
            </li>
          ))}
        </ol>
        <BottomBar>
          <Button variant="primary" size="large" onClick={() => navigate('/')}>처음으로</Button>
        </BottomBar>
      </div>
    )
  }

  const sentence = sentences[index]

  const finishPuzzle = (result, english) => {
    setSolved(result)
    setAnswer(english)
  }

  const toggleRecording = async () => {
    setError('')
    if (recording) {
      await stopRecording()
      return
    }
    cancel()
    try {
      await start()
      setRecorded(null)
      setFeedback(null)
    } catch (e) {
      setError('마이크를 사용할 수 없습니다: ' + e.message)
    }
  }

  // 녹음을 멈추고 WAV를 돌려준다 (실패하면 null)
  const stopRecording = async () => {
    setSaving(true) // 변환하는 동안 버튼을 또 누르지 못하게 잠근다
    try {
      const wav = await stop()
      setRecorded(wav)
      return wav
    } catch (e) {
      setError('녹음을 저장하지 못했습니다: ' + e.message)
      return null
    } finally {
      setSaving(false)
    }
  }

  // 피드백 버튼: 녹음 중이면 멈추고 바로 이어서 피드백을 받는다.
  const requestFeedback = async () => {
    setError('')
    setAnalyzing(true)
    try {
      const wav = recording ? await stopRecording() : recorded
      if (wav) setFeedback(await analyzeSentence(sentence.sentenceId, answer, wav))
    } catch (e) {
      setError('피드백을 받지 못했습니다: ' + e.message)
    } finally {
      setAnalyzing(false)
    }
  }

  const goNext = async () => {
    cancel()
    await stop().catch(() => {}) // 녹음 중이거나 마이크 권한을 기다리는 중에 건너뛰면 그 녹음은 버린다
    window.scrollTo(0, 0)
    setSolved(null)
    setRecorded(null)
    setFeedback(null)
    setError('')
    setIndex(index + 1)
    // 새로고침해도 이 문장부터 이어지게 위치를 라우터 state에 남긴다
    navigate('.', { replace: true, state: { ...practice, startIndex: index + 1 } })
  }

  const isLast = index === sentences.length - 1
  const busy = saving || analyzing

  let nextLabel = '건너뛰기'
  if (feedback) nextLabel = isLast ? '끝내기' : '다음 문장'

  let recordLabel = '녹음 시작'
  if (recording) recordLabel = '녹음 정지'
  else if (recorded) recordLabel = '다시 녹음'

  return (
    <div className={pageClass}>
      <div className="exam-top">
        <div className="progress-box">{index + 1} / {sentences.length}</div>
        <TopicChip topic={practice.topic} />
      </div>

      <div className="question-card">
        <span className="tag">{solved ? '영어로 말해 보세요' : '영어로 맞춰 보세요'}</span>
        <p className="question-text">{sentence.korean}</p>
        {solved && <p className="sentence-english" lang="en">{answer}</p>}
      </div>

      <WordPuzzle
        key={sentence.sentenceId}
        answers={[sentence.english, ...(sentence.alternatives ?? [])]}
        solved={solved}
        onSolved={(english) => finishPuzzle('correct', english)}
      />

      {solved && (
        <>
          <ExpressionList title="알아두면 좋은 표현" expressions={sentence.expressions} />
          <ExpressionList title="왜 이 전치사를 쓸까요?" expressions={sentence.prepositions} />
        </>
      )}
      {solved && (
        <div className="sentence-listen" ref={resultRef}>
          <Button variant="ghost" size="small" onClick={() => speak(answer, 'en-US')} disabled={recording}>
            {speaking ? '읽는 중…' : '🔊 정답 듣기'}
          </Button>
          {recorded && <RecordingPlayer audio={recorded} />}
        </div>
      )}

      {feedback && <WordFeedback feedback={feedback} />}

      {solved && !feedback && (
        <div className="record-status">
          {recording && <span className="rec-dot">● 녹음 중 {formatSeconds(seconds)}</span>}
          {analyzing && !recording && (
            <div className="sentence-analyzing">
              <Spinner />
              <span>단어별로 듣고 있어요…</span>
            </div>
          )}
          {!recording && !busy && (
            <span>
              {recorded
                ? `녹음 완료 (${formatSeconds(seconds)}) · 피드백을 눌러 보세요.`
                : `${solved === 'correct' ? '정답이에요! ' : ''}녹음 버튼을 누르고 문장을 말해 보세요.`}
            </span>
          )}
        </div>
      )}
      {error && <p className="error sentence-error">{error}</p>}

      <BottomBar className="row">
        {solved ? (
          <>
            <Button
              variant={recording ? 'danger' : !recorded && 'primary'}
              size="large"
              onClick={toggleRecording}
              disabled={busy}
            >
              {recordLabel}
            </Button>
            <Button
              variant={(recording || recorded) && !feedback && 'primary'}
              size="large"
              onClick={requestFeedback}
              disabled={busy || !!feedback || (!recording && !recorded)}
            >
              피드백
            </Button>
            <Button variant={feedback && 'primary'} size="large" onClick={goNext} disabled={busy}>{nextLabel}</Button>
          </>
        ) : (
          <Button size="large" onClick={() => finishPuzzle('shown', sentence.english)}>정답 보기</Button>
        )}
      </BottomBar>
    </div>
  )
}
