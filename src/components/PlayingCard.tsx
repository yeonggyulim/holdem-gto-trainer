import type { Card } from '../lib/poker'
import { SUIT_SYMBOL, isRed } from '../lib/poker'

interface Props {
  card: Card
  size?: 'sm' | 'md' | 'lg'
  dim?: boolean
  className?: string
}

export function PlayingCard({ card, size = 'md', dim = false, className = '' }: Props) {
  const red = isRed(card.suit)
  return (
    <div
      className={`card card--${size} ${red ? 'card--red' : 'card--black'} ${dim ? 'card--dim' : ''} ${className}`}
      aria-label={`${card.rank} ${card.suit === 's' ? '스페이드' : card.suit === 'h' ? '하트' : card.suit === 'd' ? '다이아' : '클럽'}`}
    >
      <span className="card__corner card__corner--tl">
        <span className="card__rank">{card.rank}</span>
        <span className="card__suit-sm">{SUIT_SYMBOL[card.suit]}</span>
      </span>
      <span className="card__pip">{SUIT_SYMBOL[card.suit]}</span>
      <span className="card__corner card__corner--br">
        <span className="card__rank">{card.rank}</span>
        <span className="card__suit-sm">{SUIT_SYMBOL[card.suit]}</span>
      </span>
    </div>
  )
}

export function CardBack({ size = 'sm' }: { size?: 'sm' | 'md' | 'lg' }) {
  return <div className={`card card--${size} card--back`} aria-hidden="true" />
}
