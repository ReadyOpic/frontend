import '../../styles/common/TopicPicker.scss'

/**
 * 주제별 연습 모드: 주제를 여러 개 고르는 칩 목록.
 * topics: [{ code, label }] (서버의 /exams/topics), value: 고른 code 배열 (비어 있으면 전체/랜덤)
 * 고른 주제들 안에서 itemLabel(문제 10개 / 문장 5개)이 나온다.
 */
export default function TopicPicker({ topics, value, onChange, disabled = false, itemLabel = '문제 10개' }) {
  const toggle = (code) => {
    onChange(value.includes(code) ? value.filter((c) => c !== code) : [...value, code])
  }

  return (
    <div className="topic-picker-wrap">
      <div className="topic-picker" role="group" aria-label="연습 주제 (여러 개 선택)">
        {topics.map((t) => {
          const active = value.includes(t.code)
          return (
            <button
              key={t.code}
              type="button"
              aria-pressed={active}
              className={`topic-chip ${active ? 'active' : ''}`}
              disabled={disabled}
              onClick={() => toggle(t.code)}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      <p className="topic-hint">
        {value.length === 0 ? '주제를 고르지 않으면 전체에서 랜덤으로 나와요.' : `${value.length}개 주제에서 ${itemLabel}가 나와요.`}
      </p>
    </div>
  )
}
