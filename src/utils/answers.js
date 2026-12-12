/*
  Answer checking for Type mode.
  - Ignores capital letters and extra spaces.
  - Answers with 5+ letters may have one small typo (a missing, extra or wrong letter,
    or two neighboring letters swapped) and still count — "close enough".
*/

export function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

// Number of small typos (add / remove / change a letter, or swap two neighbors) to turn a into b.
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1) // swapped neighbors
      }
    }
  }
  return d[a.length][b.length]
}

const MIN_LETTERS_FOR_TYPO = 5

/** @returns 'correct' | 'close' | 'wrong' */
export function checkAnswer(typed, answer) {
  const t = normalize(typed)
  const a = normalize(answer)
  if (!t) return 'wrong'
  if (t === a) return 'correct'
  const letters = a.replace(/[^a-z]/g, '').length
  if (letters >= MIN_LETTERS_FOR_TYPO && editDistance(t, a) <= 1) return 'close'
  return 'wrong'
}
