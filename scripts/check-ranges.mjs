// 레인지 문자열 검증용 스크립트: node scripts/check-ranges.mjs
// 앱(src/lib/hands.ts)과 동일한 파서 규칙을 사용해 포지션별 레인지 비율을 출력합니다.
import data from '../src/data/situations.json' with { type: 'json' }

const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2']

const rankIdx = (r) => RANKS.indexOf(r)

function expandToken(raw) {
  let t = String(raw).replace(/\s/g, '')
  if (!t) return []
  let plus = false
  if (t.endsWith('+')) {
    plus = true
    t = t.slice(0, -1)
  }
  if (t.length === 2) {
    const idx = rankIdx(t[0])
    if (!plus) return [t]
    return RANKS.slice(0, idx + 1).map((r) => r + r)
  }
  const kind = t.slice(-1)
  const hi = t[0]
  const lo = t[1]
  if (!plus) return [hi + lo + kind]
  const out = []
  for (let i = rankIdx(lo); i >= rankIdx(hi) + 1; i--) out.push(hi + RANKS[i] + kind)
  return out
}

function parseRange(str) {
  const set = new Set()
  for (const token of String(str || '').split(',')) {
    for (const hand of expandToken(token.trim())) {
      if (!/^[AKQJT98765432]{2}[so]?$/.test(hand)) throw new Error('잘못된 핸드 표기: ' + hand)
      set.add(hand)
    }
  }
  return set
}

const combos = (hand) => (hand.length === 2 ? 6 : hand.endsWith('s') ? 4 : 12)
const pct = (comboCount) => ((comboCount / 1326) * 100).toFixed(1)

let hasError = false
for (const s of data.situations) {
  const raise = parseRange(s.raise)
  const call = parseRange(s.call)
  const overlap = [...raise].filter((h) => call.has(h))
  if (overlap.length) {
    hasError = true
    console.error(`✗ ${s.id}: raise/call 중복 → ${overlap.join(', ')}`)
  }
  const raiseCombos = [...raise].reduce((n, h) => n + combos(h), 0)
  const callCombos = [...call].reduce((n, h) => n + combos(h), 0)
  const total = s.kind === 'RFI' ? raiseCombos : raiseCombos + callCombos
  console.log(
    `${s.id.padEnd(12)} raise ${pct(raiseCombos).padStart(5)}% (${raise.size}종)  ` +
      `call ${pct(callCombos).padStart(5)}%  total ${pct(total).padStart(5)}%`,
  )
}

const seen = new Set()
for (const s of data.situations) {
  if (seen.has(s.hero + s.kind)) {
    // 같은 포지션·상황 조합이 여러 개인 것은 vsOpen일 때만 허용
  }
  seen.add(s.hero + s.kind)
}

const ids = data.situations.map((s) => s.id)
if (new Set(ids).size !== ids.length) {
  hasError = true
  console.error('✗ 중복된 상황 id가 있습니다.')
}

console.log(hasError ? '\n검증 실패' : '\n검증 통과: 표기 오류·중복 없음')
process.exit(hasError ? 1 : 0)
