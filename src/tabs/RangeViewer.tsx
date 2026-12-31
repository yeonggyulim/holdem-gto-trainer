import { useMemo, useState } from 'react'
import {
  ALL_SITUATIONS,
  POSITION_ORDER,
  actionLabel,
  combosOf,
  summarize,
  type Position,
  type Situation,
} from '../lib/hands'
import { MatrixLegend, RangeMatrix } from '../components/RangeMatrix'

const POSITION_DESC: Record<Position, string> = {
  UTG: '가장 먼저 행동 · 가장 타이트',
  HJ: 'UTG보다 한 칸 뒤 · 조금 넓게',
  CO: '버튼 바로 앞 · 스틸 시작',
  BTN: '플랍 포지션 보장 · 최대한 넓게',
  SB: '포지션 없음 · 레이즈로 압박',
  BB: '이미 1bb 투자 · 넓게 디펜드',
}

export function RangeViewer() {
  const byPosition = useMemo(() => {
    const map: Partial<Record<Position, Situation[]>> = {}
    for (const s of ALL_SITUATIONS) {
      map[s.hero] = [...(map[s.hero] ?? []), s]
    }
    return map
  }, [])

  const [hero, setHero] = useState<Position>('BTN')
  const variants = byPosition[hero] ?? []
  const [situationId, setSituationId] = useState<string>(variants[0]?.id ?? ALL_SITUATIONS[0].id)
  const situation = variants.find((s) => s.id === situationId) ?? variants[0] ?? ALL_SITUATIONS[0]
  const [selected, setSelected] = useState<string | null>('AKs')

  const summary = summarize(situation)
  const selectedAction = selected ? situation.ranges[selected] ?? 'fold' : null

  const changePosition = (pos: Position) => {
    setHero(pos)
    const first = byPosition[pos]?.[0]
    if (first) setSituationId(first.id)
  }

  return (
    <section className="tab">
      <div className="filters" role="tablist" aria-label="포지션 선택">
        {POSITION_ORDER.map((pos) => (
          <button
            key={pos}
            className={`chip ${hero === pos ? 'chip--on' : ''}`}
            onClick={() => changePosition(pos)}
            role="tab"
            aria-selected={hero === pos}
          >
            {pos}
          </button>
        ))}
      </div>

      {variants.length > 1 && (
        <div className="filters filters--sub" role="tablist" aria-label="상황 선택">
          {variants.map((v) => (
            <button
              key={v.id}
              className={`chip chip--ghost ${situation.id === v.id ? 'chip--on' : ''}`}
              onClick={() => setSituationId(v.id)}
              role="tab"
              aria-selected={situation.id === v.id}
            >
              {v.kind === 'RFI' ? `${v.hero} 오픈 (RFI)` : `${v.hero} vs ${v.villain} 오픈`}
            </button>
          ))}
        </div>
      )}

      <div className="panel">
        <div className="chart__head">
          <h2>
            {situation.title}
            <span className="chart__pct">{situation.totalPercent.toFixed(1)}%</span>
          </h2>
          <MatrixLegend situation={situation} />
        </div>

        <p className="viewer__desc">
          <b>{POSITION_DESC[situation.hero]}</b> · {situation.description}
        </p>

        <div className="viewer__summary">
          <div className="viewer__stat viewer__stat--raise">
            <span className="viewer__stat-label">{situation.raiseShort}</span>
            <span className="viewer__stat-value">{situation.raisePercent.toFixed(1)}%</span>
          </div>
          {situation.kind === 'vsOpen' && (
            <div className="viewer__stat viewer__stat--call">
              <span className="viewer__stat-label">Call</span>
              <span className="viewer__stat-value">{situation.callPercent.toFixed(1)}%</span>
            </div>
          )}
          <div className="viewer__stat viewer__stat--fold">
            <span className="viewer__stat-label">Fold</span>
            <span className="viewer__stat-value">{summary.fold.toFixed(1)}%</span>
          </div>
          <div className="viewer__stat">
            <span className="viewer__stat-label">플레이 콤보</span>
            <span className="viewer__stat-value">
              {Math.round((situation.totalPercent / 100) * 1326)}
              <small> / 1326</small>
            </span>
          </div>
        </div>

        <RangeMatrix
          situation={situation}
          selected={selected}
          onSelect={(hand) => setSelected(hand === selected ? null : hand)}
        />

        {selected && selectedAction ? (
          <div className={`hand-detail hand-detail--${selectedAction}`}>
            <div className="hand-detail__hand">{selected}</div>
            <div className="hand-detail__body">
              <div className="hand-detail__action">{actionLabel(selectedAction, situation)}</div>
              <div className="hand-detail__meta">
                {combosOf(selected)} 콤보 · 전체 핸드의 {((combosOf(selected) / 1326) * 100).toFixed(2)}%
                {selectedAction !== 'fold' && (
                  <>
                    {' '}· {selectedAction === 'call' ? '콜' : situation.raiseShort === 'Raise' ? '오픈' : '3-벳'} 레인지 내{' '}
                    {((combosOf(selected) / (((selectedAction === 'call' ? situation.callPercent : situation.raisePercent) / 100) * 1326)) * 100).toFixed(1)}%
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="chart__hint">차트의 핸드를 누르면 액션과 콤보 정보를 볼 수 있어요.</p>
        )}
      </div>
    </section>
  )
}
