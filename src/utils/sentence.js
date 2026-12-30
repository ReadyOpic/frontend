/** 단어별 피드백 상태의 이름과 표시 (색만으로 구분하지 않게 기호도 같이 보여 준다) */
export const WORD_STATUS = {
  GOOD: { label: '좋아요', mark: '✓' },
  PRONUNCIATION: { label: '발음', mark: '△' },
  WRONG: { label: '다른 단어', mark: '✕' },
  MISSING: { label: '빠뜨림', mark: '–' },
}

/** 같은 단어인지 비교하는 값. 대소문자와 앞뒤 문장 부호는 무시한다. ("Today," = "today.") */
const normalize = (word) => word.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')

const isSameWord = (a, b) => normalize(a) === normalize(b)

/**
 * 앞에서부터 정답과 순서가 같은 단어 수를 센다.
 * 정답으로 인정하는 어순이 여러 개면 가장 길게 맞은 것을 기준으로 삼는다. { answer, matched }
 */
export const findClosestAnswer = (placed, answers) => {
  const countMatched = (answer) => {
    const wrongAt = placed.findIndex((word, i) => !isSameWord(word, answer[i]))
    return wrongAt < 0 ? placed.length : wrongAt
  }
  return answers
    .map((answer) => ({ answer, matched: countMatched(answer) }))
    .reduce((best, next) => (next.matched > best.matched ? next : best))
}

/** 0 ~ count-1을 섞은 배열. 섞었는데 우연히 정답 순서가 되면 다시 섞는다. */
export const shuffleIndexes = (count) => {
  const indexes = Array.from({ length: count }, (_, i) => i)
  if (count < 2) return indexes
  do {
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[indexes[i], indexes[j]] = [indexes[j], indexes[i]]
    }
  } while (indexes.every((value, i) => value === i))
  return indexes
}
