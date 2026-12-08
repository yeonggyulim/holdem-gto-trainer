import type { Position } from '../lib/hands'
import type { Card } from '../lib/poker'
import { PlayingCard } from './PlayingCard'

interface Props {
  hero: Position
  villain?: Position
  cards: [Card, Card]
  revealCards?: boolean
  caption?: string
}

const SEATS: { pos: Position; x: number; y: number }[] = [
  { pos: 'SB', x: 8, y: 68 },
  { pos: 'BB', x: 8, y: 18 },
  { pos: 'UTG', x: 50, y: 5 },
  { pos: 'HJ', x: 92, y: 18 },
  { pos: 'CO', x: 92, y: 68 },
  { pos: 'BTN', x: 50, y: 92 },
]

const BLIND_LABEL: Partial<Record<Position, string>> = {
  SB: '0.5bb',
  BB: '1bb',
}

export function PositionTable({ hero, villain, cards, revealCards = true, caption }: Props) {
  return (
    <div className="table">
      <div className="table__felt">
        <div className="table__center">
          <div className="table__cards">
            <PlayingCard card={cards[0]} size="lg" />
            <PlayingCard card={cards[1]} size="lg" />
          </div>
          <div className="table__caption">{caption ?? '6-MAX · 100bb'}</div>
        </div>

        {SEATS.map(({ pos, x, y }) => {
          const isHero = pos === hero
          const isVillain = pos === villain
          return (
            <div
              key={pos}
              className={`seat ${isHero ? 'seat--hero' : ''} ${isVillain ? 'seat--villain' : ''}`}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span className="seat__pos">{pos}</span>
              {pos === 'BTN' && <span className="seat__dealer">D</span>}
              {isHero && <span className="seat__tag">HERO</span>}
              {isVillain && <span className="seat__tag seat__tag--villain">OPEN</span>}
              {!isHero && BLIND_LABEL[pos] && <span className="seat__blind">{BLIND_LABEL[pos]}</span>}
            </div>
          )
        })}
        {!revealCards && <div className="table__hidden" aria-hidden="true" />}
      </div>
    </div>
  )
}
