export const validName = name => typeof name === 'string' && /^[A-Za-z0-9ĄĆĘŁŃÓŚŹŻąćęłńóśźż_-]{3,20}$/.test(name)
export const validScore = n => Number.isInteger(n) && n >= 0 && n <= 9999

export function messages(event, source, origin, id) {
  const m = event.data
  if (event.source !== source || event.origin !== origin || m?.type !== 'bulkserial' ||
      !m.sim || m.id !== id || !Array.isArray(m.data)) return []
  return m.data.flatMap(part => {
    if (typeof part?.data !== 'string') return []
    const match = /^(READY|HIT|MISS|LATE|GO:[1-9]\d{2,3}|SCORE:(?:0|[1-9]\d{0,3}))\r?\n$/.exec(part.data)
    return match ? [match[1]] : []
  })
}

// Consume each reaction once. Accept a final score only after a complete game.
export function game() {
  let score = 0, lives = 3, phase = 'waiting'
  return line => {
    if (phase === 'waiting' && line === 'GO:'+Math.max(420,1600-score*40)) {
      phase = 'playing'
    } else if (phase === 'playing' && ['HIT','MISS','LATE'].includes(line)) {
      if (line === 'HIT') score++
      else lives--
      phase = lives && score < 9999 ? 'waiting' : 'ending'
    } else if (phase === 'ending' && line === 'SCORE:'+score) {
      phase = 'done'
    } else return null
    return {score,lives,phase}
  }
}
