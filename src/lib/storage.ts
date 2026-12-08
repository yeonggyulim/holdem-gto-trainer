import type { Position } from './hands'

export interface PositionStat {
  total: number
  correct: number
}

export interface PreflopStats {
  total: number
  correct: number
  streak: number
  bestStreak: number
  byPosition: Partial<Record<Position, PositionStat>>
  bySituation: Record<string, PositionStat>
}

export interface PotStats {
  total: number
  correct: number
  streak: number
  bestStreak: number
}

export interface TrainerStats {
  preflop: PreflopStats
  pot: PotStats
}

const KEY = 'holdem-gto-trainer/stats/v1'

export const emptyStats = (): TrainerStats => ({
  preflop: { total: 0, correct: 0, streak: 0, bestStreak: 0, byPosition: {}, bySituation: {} },
  pot: { total: 0, correct: 0, streak: 0, bestStreak: 0 },
})

export function loadStats(): TrainerStats {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyStats()
    const parsed = JSON.parse(raw) as Partial<TrainerStats>
    const base = emptyStats()
    return {
      preflop: { ...base.preflop, ...(parsed.preflop ?? {}) },
      pot: { ...base.pot, ...(parsed.pot ?? {}) },
    }
  } catch {
    return emptyStats()
  }
}

export function saveStats(stats: TrainerStats): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats))
  } catch {
    /* 저장 공간이 없는 환경(시크릿 모드 등)에서는 조용히 무시 */
  }
}

export function resetStats(): TrainerStats {
  const fresh = emptyStats()
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* noop */
  }
  return fresh
}

export function accuracy(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100)
}
