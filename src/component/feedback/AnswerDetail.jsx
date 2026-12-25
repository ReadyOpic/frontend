import SampleAnswer from '../common/SampleAnswer.jsx'
import HighlightedTranscript from './HighlightedTranscript.jsx'
import '../../styles/components/AnswerDetail.scss'

/**
 * 문제 1개의 예문(문제) + 내 답변 전사 + 피드백.
 * 초보자 모드 회차는 예시 답안과 끊어 읽기 피드백이 더 오고, 문법 · 모범 답안은 오지 않는다.
 */
export default function AnswerDetail({ answer }) {
  return (
    <div className="answer-detail">
      <section>
        <h4>문제 {answer.orderNumber} · {answer.questionType}</h4>
        <p className="question-text small">{answer.question}</p>
      </section>

      <SampleAnswer key={answer.questionId} text={answer.sampleAnswer} className="in-detail" />

      {!answer.answerId && <p className="muted">답변하지 않은 문제입니다.</p>}
      {answer.answerId && answer.status !== 'DONE' && (
        <p className="muted">피드백을 만들지 못했습니다 ({answer.status}).</p>
      )}
      {answer.status === 'DONE' && (
        <>
          <section>
            <h4>내 답변 {answer.score != null && <span className="score">{answer.score}점</span>}</h4>
            <HighlightedTranscript key={answer.answerId} text={answer.transcript} highlights={answer.highlights} />
          </section>
          {answer.grammarFeedback && (
            <section>
              <h4>문법 · 표현</h4>
              <p className="pre">{answer.grammarFeedback}</p>
            </section>
          )}
          <section>
            <h4>{answer.sampleAnswer ? '발음 · 톤' : '발음 · 톤 · 유창성'}</h4>
            <p className="pre">{answer.deliveryFeedback}</p>
          </section>
          {answer.pauseFeedback && (
            <section>
              <h4>끊어 읽기 · 쉬는 곳</h4>
              <p className="pre">{answer.pauseFeedback}</p>
            </section>
          )}
          {answer.improvedAnswer && (
            <section>
              <h4>모범 답안</h4>
              <p className="transcript">{answer.improvedAnswer}</p>
            </section>
          )}
        </>
      )}
    </div>
  )
}
