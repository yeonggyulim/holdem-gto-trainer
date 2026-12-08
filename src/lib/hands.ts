import rawData from '../data/situations.json'

export const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'] as const
export type Rank = (typeof RANKS)[number]
export const SUITS = ['s', 'h', 'd', 'c'] as const
export type Suit = (typeof SUITS)[number]
export type Action = 'raise' | 'call' | 'fold'
export type Position = 'UTG' | 'HJ' | 'CO' | 'BTN' | 'SB' | 'BB'

export interface Situation {
  id: string
  title: string
  short: string
  hero: Position
  villain?: Position
  kind: 'RFI' | 'vsOpen'
  raiseShort: string
  raiseLabel: string
  description: string
  /** 핸드 클래스 → 액션 */
  ranges: Record<string, Action>
  raisePercent: number
  callPercent: number
  totalPercent: number
}

/** 13×13 매트릭스: 행 = 첫 번째 랭크, 열 = 두 번째 랭크. 대각선 = 페어, 위 = 수티드, 아래 = 오프수트 */
export const HAND_MATRIX: string[][] = RANKS.map((r1, i) =>
  RANKS.map((r2, j) => (i === j ? `${r1}${r1}` : i < j ? `${r1}${r2}s` : `${r2}${r1}o`)),
)
export const ALL_HANDS: string[] = HAND_MATRIX.flat()

export const rankIdx = (r: string): number => RANKS.indexOf(r as Rank)

export function combosOf(hand: string): number {
  if (hand.length === 2) return 6
  return hand.endsWith('s') ? 4 : 12
}

export function expandToken(raw: string): string[] {
  let t = raw.replace(/\s/g, '')
  if (!t) return []
  let plus = false
  if (t.endsWith('+')) {
    plus = true
    t = t.slice(0, -1)
  }
  if (t.length === 2) {
    const idx = rankIdx(t[0])
    if (idx < 0) return []
    return plus ? RANKS.slice(0, idx + 1).map((r) => `${r}${r}`) : [t]
  }
  const kind = t.slice(-1)
  const hi = t[0]
  const lo = t[1]
  if (rankIdx(hi) < 0 || rankIdx(lo) < 0) return []
  if (!plus) return [`${hi}${lo}${kind}`]
  const out: string[] = []
  for (let i = rankIdx(lo); i >= rankIdx(hi) + 1; i--) out.push(`${hi}${RANKS[i]}${kind}`)
  return out
}

export function parseRange(text: string): Set<string> {
  const set = new Set<string>()
  for (const token of (text || '').split(',')) {
    for (const hand of expandToken(token.trim())) set.add(hand)
  }
  return set
}

interface RawSituation {
  id: string
  title: string
  short: string
  hero: Position
  villain?: Position
  kind: 'RFI' | 'vsOpen'
  raiseShort: string
  raiseLabel: string
  description: string
  raise: string
  call: string
}

function buildSituation(raw: RawSituation): Situation {
  const raiseSet = parseRange(raw.raise)
  const callSet = parseRange(raw.call)
  const ranges: Record<string, Action> = {}
  for (const hand of ALL_HANDS) {
    if (raiseSet.has(hand)) ranges[hand] = 'raise'
    else if (callSet.has(hand)) ranges[hand] = 'call'
    else ranges[hand] = 'fold'
  }
  let raiseCombos = 0
  let callCombos = 0
  raiseSet.forEach((h) => (raiseCombos += combosOf(h)))
  callSet.forEach((h) => (callCombos += combosOf(h)))
  const total = raw.kind === 'RFI' ? raiseCombos : raiseCombos + callCombos
  return {
    ...raw,
    ranges,
    raisePercent: (raiseCombos / 1326) * 100,
    callPercent: (callCombos / 1326) * 100,
    totalPercent: (total / 1326) * 100,
  }
}

export const ALL_SITUATIONS: Situation[] = (rawData.situations as RawSituation[]).map(buildSituation)

export const SITUATIONS_BY_ID: Record<string, Situation> = Object.fromEntries(
  ALL_SITUATIONS.map((s) => [s.id, s]),
)

export const POSITION_ORDER: Position[] = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB']

export function actionLabel(action: Action, situation: Situation): string {
  if (action === 'raise') return situation.raiseShort
  if (action === 'call') return 'Call'
  return 'Fold'
}

/** 액션별 콤보 수 / 비율 요약 */
export function summarize(situation: Situation): { raise: number; call: number; fold: number } {
  let raise = 0
  let call = 0
  let fold = 0
  for (const hand of ALL_HANDS) {
    const a = situation.ranges[hand]
    if (a === 'raise') raise += combosOf(hand)
    else if (a === 'call') call += combosOf(hand)
    else fold += combosOf(hand)
  }
  return {
    raise: (raise / 1326) * 100,
    call: (call / 1326) * 100,
    fold: (fold / 1326) * 100,
  }
}
