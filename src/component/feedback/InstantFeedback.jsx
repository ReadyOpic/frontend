import Spinner from '../common/Spinner.jsx'
import AnswerDetail from './AnswerDetail.jsx'
import RecordingPlayer from './RecordingPlayer.jsx'
import { useAnswerFeedback } from '../../hooks/useAnswerFeedback.js'
import '../../styles/components/InstantFeedback.scss'

/**
 * 시험 중 "문제마다 피드백": 방금 올린 답변의 분석이 끝나면 그 문제의 피드백을 보여준다.
 * audio: 방금 녹음한 WAV blob. 서버에서 다시 받지 않고 브라우저에 있는 것을 바로 재생한다.
 */
export default function InstantFeedback({ answerId, audio }) {
  const { feedback, loading, timedOut, error } = useAnswerFeedback(answerId)

  return (
    <div className="instant-feedback">
      {audio && (
        <div className="instant-feedback-play">
          <RecordingPlayer audio={audio} />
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
    </div>
  )
}
