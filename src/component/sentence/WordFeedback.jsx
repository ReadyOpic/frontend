import { WORD_STATUS } from '../../utils/sentence.js'
import '../../styles/components/WordFeedback.scss'

/** 문장 연습의 단어별 피드백. feedback: { transcript, words: [{ word, status, heard, feedback }], feedback } */
export default function WordFeedback({ feedback }) {
  const { transcript, words } = feedback
  const toFix = words.filter((w) => w.status !== 'GOOD')

  return (
    <div className="word-feedback">
      <h4>{words.length}단어 중 {words.length - toFix.length}단어를 잘 말했어요</h4>
      <p className="word-feedback-words" lang="en">
        {words.map(({ word, status }, i) => (
          <span key={i} className={`word-result ${status.toLowerCase()}`}>
            {word} <i aria-label={WORD_STATUS[status].label} role="img">{WORD_STATUS[status].mark}</i>
          </span>
        ))}
      </p>

      {toFix.length > 0 && (
        <ul className="word-feedback-list">
          {toFix.map((w, i) => (
            <li key={i}>
              <span className={`word-result ${w.status.toLowerCase()}`} lang="en">{w.word}</span>
              <div>
                <small>
                  {WORD_STATUS[w.status].label}
                  {w.heard && <> · 들린 말: <span lang="en">{w.heard}</span></>}
                </small>
                {w.feedback && <p>{w.feedback}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="word-feedback-summary">{feedback.feedback}</p>
      <p className="muted">내가 한 말: {transcript ? <span lang="en">{transcript}</span> : '들리지 않았어요'}</p>
    </div>
  )
}
