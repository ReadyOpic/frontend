import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { findSentenceAudioBlob, findSentencePractice } from '../apis/sentence.js'
import { useSpeech } from '../hooks/useSpeech.js'
import Button from '../component/common/Button.jsx'
import Spinner from '../component/common/Spinner.jsx'
import RecordingPlayer from '../component/feedback/RecordingPlayer.jsx'
import CenteredPage from '../component/layout/CenteredPage.jsx'
import PageHeader from '../component/layout/PageHeader.jsx'
import ExpressionList from '../component/sentence/ExpressionList.jsx'
import WordFeedback from '../component/sentence/WordFeedback.jsx'
import { formatDateTime } from '../utils/format.js'
import '../styles/pages/ExamDetailPage.scss'
import '../styles/pages/SentencePage.scss'

/** 마이페이지에서 고른 하루 5문장 연습: 문장별 피드백과 내 녹음 */
export default function SentenceDetailPage() {
  const practiceId = useLocation().state?.practiceId
  const { speak, cancel, speaking } = useSpeech()
  const [detail, setDetail] = useState(null)
  const [selected, setSelected] = useState(null)
  const [audio, setAudio] = useState(null) // 고른 문장의 녹음
  const [error, setError] = useState('')
  const [audioError, setAudioError] = useState('')

  useEffect(() => {
    if (!practiceId) return
    findSentencePractice(practiceId)
      .then((data) => {
        setDetail(data)
        setSelected(data.sentences.find((s) => s.feedback) ?? data.sentences[0]) // 피드백이 있는 첫 문장부터
      })
      .catch((e) => setError(e.message))
  }, [practiceId])

  // 문장을 고르면 그 녹음을 받아 둔다.
  useEffect(() => {
    setAudio(null)
    setAudioError('')
    if (!selected?.feedback) return
    let ignore = false // 받는 동안 다른 문장을 골랐으면 버린다
    findSentenceAudioBlob(selected.sentenceId)
      .then((blob) => !ignore && setAudio(blob))
      .catch(() => !ignore && setAudioError('녹음을 불러오지 못했습니다.'))
    return () => {
      ignore = true
    }
  }, [selected])

  const select = (sentence) => {
    cancel()
    setSelected(sentence)
  }

  // 주소를 직접 입력해 들어와서 연습 정보가 없으면 마이페이지로 보낸다.
  if (!practiceId) return <Navigate to="/mypage" replace />
  if (error) return <CenteredPage><p className="error">{error}</p></CenteredPage>
  if (!detail) return <CenteredPage><Spinner /></CenteredPage>

  // 다른 어순으로 맞춰 녹음했으면 그 문장을 보여 준다
  const english = selected.feedback?.words.map((w) => w.word).join(' ') ?? selected.english
  const topicSuffix = detail.topic ? ` · ${detail.topic}` : ''

  return (
    <div className={`page sentence-detail ${detail.beginnerMode ? 'beginner' : ''}`}>
      <PageHeader
        backTo="/mypage"
        backState={{ tab: 'sentence' }}
        backLabel="← 마이페이지"
        title={`하루 5문장 · ${formatDateTime(detail.startedTime)}${topicSuffix}`}
      />

      <div className="question-grid">
        {detail.sentences.map((s, i) => (
          <button
            key={s.sentenceId}
            className={`q-btn ${selected === s ? 'active' : ''} ${s.feedback ? '' : 'empty'}`}
            aria-pressed={selected === s}
            onClick={() => select(s)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="detail-body">
        <p className="question-text small">{selected.korean}</p>
        <p className="sentence-english" lang="en">{english}</p>
        <ExpressionList title="알아두면 좋은 표현" expressions={selected.expressions} />
        <ExpressionList title="왜 이 전치사를 쓸까요?" expressions={selected.prepositions} />
        <div className="sentence-listen">
          <Button variant="ghost" size="small" onClick={() => speak(english, 'en-US')}>
            {speaking ? '읽는 중…' : '🔊 정답 듣기'}
          </Button>
          {audio && <RecordingPlayer audio={audio} />}
        </div>
        {audioError && <p className="error">{audioError}</p>}
        {selected.feedback
          ? <WordFeedback feedback={selected.feedback} />
          : <p className="muted">피드백을 받지 않고 넘어간 문장이에요.</p>}
      </div>
    </div>
  )
}
