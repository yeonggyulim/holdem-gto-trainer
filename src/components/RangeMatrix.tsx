import { HAND_MATRIX } from '../lib/hands'
import type { Situation } from '../lib/hands'

interface Props {
  situation: Situation
  /** 현재 문제의 핸드 (강조 표시) */
  highlight?: string | null
  /** 뷰어에서 선택한 핸드 */
  selected?: string | null
  onSelect?: (hand: string) => void
  compact?: boolean
}

const ACTION_CLASS: Record<string, string> = {
  raise: 'cell--raise',
  call: 'cell--call',
  fold: 'cell--fold',
}

export function RangeMatrix({ situation, highlight, selected, onSelect, compact = false }: Props) {
  return (
    <div className={`matrix ${compact ? 'matrix--compact' : ''}`} role="grid" aria-label={`${situation.title} 레인지 차트`}>
      {HAND_MATRIX.map((row, i) => (
        <div className="matrix__row" role="row" key={i}>
          {row.map((hand) => {
            const action = situation.ranges[hand] ?? 'fold'
            const classes = [
              'cell',
              ACTION_CLASS[action],
              highlight === hand ? 'cell--current' : '',
              selected === hand ? 'cell--selected' : '',
            ]
              .filter(Boolean)
              .join(' ')
            const label = hand.replace(/[so]$/, '')
            const content = (
              <>
                <span className="cell__label">{label}</span>
                {hand.endsWith('s') && <span className="cell__kind">s</span>}
              </>
            )
            return onSelect ? (
              <button
                type="button"
                key={hand}
                className={classes}
                onClick={() => onSelect(hand)}
                title={hand}
                aria-label={`${hand} · ${action === 'raise' ? situation.raiseShort : action === 'call' ? 'Call' : 'Fold'}`}
              >
                {content}
              </button>
            ) : (
              <div key={hand} className={classes} title={hand} role="gridcell" aria-label={hand}>
                {content}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export function MatrixLegend({ situation }: { situation: Situation }) {
  return (
    <div className="legend">
      <span className="legend__item">
        <i className="swatch swatch--raise" /> {situation.raiseShort}
      </span>
      {situation.kind === 'vsOpen' && (
        <span className="legend__item">
          <i className="swatch swatch--call" /> Call
        </span>
      )}
      <span className="legend__item">
        <i className="swatch swatch--fold" /> Fold
      </span>
      <span className="legend__item legend__item--hint">
        <i className="swatch swatch--current" /> 현재 핸드
      </span>
    </div>
  )
}
