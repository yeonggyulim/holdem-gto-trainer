import { RANKS, SUITS, type Rank, type Suit, type Situation, combosOf, ALL_HANDS } from './hands'

export interface Card {
  rank: Rank
  suit: Suit
}

export const SUIT_SYMBOL: Record<Suit, string> = { s: '♠', h: '♥', d: '♦', c: '♣' }
export const SUIT_NAME: Record<Suit, string> = { s: '스페이드', h: '하트', d: '다이아', c: '클럽' }

export function isRed(suit: Suit): boolean {
  return suit === 'h' || suit === 'd'
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** 핸드 클래스("AKs", "TT", "Q9o")에 맞는 실제 카드 2장을 만듭니다. */
export function dealCards(hand: string): [Card, Card] {
  const suits = shuffle([...SUITS])
  if (hand.length === 2) {
    return [
      { rank: hand[0] as Rank, suit: suits[0] },
      { rank: hand[1] as Rank, suit: suits[1] },
    ]
  }
  const hi = hand[0] as Rank
  const lo = hand[1] as Rank
  const suited = hand.endsWith('s')
  if (suited) {
    const suit = suits[0]
    return [
      { rank: hi, suit },
      { rank: lo, suit },
    ]
  }
  return [
    { rank: hi, suit: suits[0] },
    { rank: lo, suit: suits[1] },
  ]
}

export function handOfCards(cards: [Card, Card]): string {
  const [a, b] = cards
  if (a.rank === b.rank) return `${a.rank}${b.rank}`
  const [hi, lo] = RANKS.indexOf(a.rank) < RANKS.indexOf(b.rank) ? [a, b] : [b, a]
  return `${hi.rank}${lo.rank}${hi.suit === lo.suit ? 's' : 'o'}`
}

/**
 * 퀴즈용 핸드 샘플링.
 * 55%는 실제로 플레이하는 핸드(레이즈/콜)에서, 45%는 169개 전체에서 균등 추출해
 * 경계 핸드와 명백한 폴드 핸드를 함께 연습합니다.
 */
export function sampleHand(situation: Situation): string {
  const playable = ALL_HANDS.filter((h) => situation.ranges[h] !== 'fold')
  if (playable.length > 0 && Math.random() < 0.55) {
    // 콤보 수 가중 추출 (실전에서 더 자주 나오는 핸드가 더 자주 등장)
    const totalWeight = playable.reduce((n, h) => n + combosOf(h), 0)
    let r = Math.random() * totalWeight
    for (const h of playable) {
      r -= combosOf(h)
      if (r <= 0) return h
    }
    return pick(playable)
  }
  return pick(ALL_HANDS)
}

/* ------------------------- 팟 오즈 계산 ------------------------- */

export type Street = 'flop' | 'turn'

/** 콜에 필요한 최소 승률(%) = 콜 금액 / (콜 후 최종 팟) */
export function requiredEquity(pot: number, bet: number): number {
  const finalPot = pot + bet + bet
  if (finalPot <= 0) return 0
  return (bet / finalPot) * 100
}

/** 4-2 법칙(아웃츠 > 8이면 보정) 기반 예상 에퀴티(%) */
export function equityFromOuts(outs: number, street: Street): number {
  const safeOuts = Math.max(0, Math.min(outs, 21))
  if (street === 'turn') return Math.min(100, safeOuts * 2)
  const raw = safeOuts * 4 - (safeOuts > 8 ? safeOuts - 8 : 0)
  return Math.min(100, raw)
}

/** 콜의 기대값 (입력과 같은 단위, 보통 bb) */
export function evOfCall(pot: number, bet: number, equityPercent: number): number {
  const e = equityPercent / 100
  return e * (pot + bet) - (1 - e) * bet
}

export function potOddsRatio(pot: number, bet: number): number {
  if (bet <= 0) return 0
  return (pot + bet) / bet
}

export interface OutsPreset {
  label: string
  outs: number
  hint: string
}

export const OUTS_PRESETS: OutsPreset[] = [
  { label: '플러시 드로우', outs: 9, hint: '같은 무늬 4장 → 5장' },
  { label: '오픈엔드', outs: 8, hint: '양차 스트레이트 드로우' },
  { label: '것샷', outs: 4, hint: '한 장 스트레이트 드로우' },
  { label: '오버카드 2장', outs: 6, hint: '탑페어보다 높은 두 장' },
  { label: '페어 → 셋', outs: 2, hint: '포켓페어가 셋이 되는 경우' },
  { label: '플러시+것샷', outs: 12, hint: '콤보 드로우' },
  { label: '플러시+오픈엔드', outs: 15, hint: '최강 콤보 드로우' },
  { label: '투 오버+것샷', outs: 10, hint: '오버카드 2장 + 것샷' },
]
