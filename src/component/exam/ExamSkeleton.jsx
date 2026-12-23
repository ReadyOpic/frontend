import { useEffect, useState } from 'react'
import BottomBar from '../layout/BottomBar.jsx'
import Skeleton from '../common/Skeleton.jsx'
import Spinner from '../common/Spinner.jsx'
import '../../styles/pages/ExamPage.scss'
import '../../styles/components/SampleAnswer.scss'
import '../../styles/components/ExamSkeleton.scss'

// 서버가 진행률을 알려 주지 않아서, 보통 걸리는 시간(1~2분)에 맞춰 문구를 바꾼다.
const STEPS = [
  { afterMs: 0, text: '주제 분석 중…' },
  { afterMs: 10 * 1000, text: '질문 생성 중…', beginnerText: '질문과 예시 답안 생성 중…' },
  { afterMs: 60 * 1000, text: '거의 다 됐어요…' },
  { afterMs: 2 * 60 * 1000, text: '평소보다 조금 더 걸리고 있어요…' },
]

/** 문제를 만드는 동안 보여 주는 시험 화면(ExamPage) 모양의 자리 표시 */
export default function ExamSkeleton({ beginnerMode = false }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const timers = STEPS.slice(1).map(({ afterMs }, i) => setTimeout(() => setStep(i + 1), afterMs))
    return () => timers.forEach(clearTimeout)
  }, [])

  const { text, beginnerText } = STEPS[step]

  return (
    <div className={`page exam exam-skeleton ${beginnerMode ? 'beginner' : ''}`}>
      <div className="progress-box"><Skeleton className="skeleton-progress" /></div>

      <div className="loading-status" role="status">
        <Spinner />
        <div>
          <strong>{(beginnerMode && beginnerText) || text}</strong>
          <small>AI가 맞춤 문제를 만들고 있어요. 1~2분 걸릴 수 있어요.</small>
        </div>
      </div>

      <div className="question-card">
        <Skeleton className="skeleton-tag" />
        <div className="skeleton-text">
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </div>
        <Skeleton className="skeleton-listen" />
      </div>

      {beginnerMode && (
        <div className="sample-answer">
          <div className="skeleton-text">
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </div>
        </div>
      )}

      <BottomBar className="row">
        <Skeleton className="skeleton-button" />
        <Skeleton className="skeleton-button" />
      </BottomBar>
    </div>
  )
}
