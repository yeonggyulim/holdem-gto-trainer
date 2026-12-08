import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ALL_SITUATIONS,
  SITUATIONS_BY_ID,
  actionLabel,
  combosOf,
  type Action,
  type Situation,
} from '../lib/hands'
import { dealCards, handOfCards, sampleHand, type Card } from '../lib/poker'
import { accuracy, loadStats, resetStats, saveStats, type PreflopStats } from '../lib/storage'
import { PositionTable } from '../components/PositionTable'
import { MatrixLegend, RangeMatrix } from '../components/RangeMatrix'

interface Question {
  situation: Situation
  hand: string
  cards: [Card, Card]
}

function makeQuestion(pool: Situation[]): Question {
  const situation = pool[Math.floor(Math.random() * pool.length)]
  const hand = sampleHand(situation)
  return { situation, hand, cards: dealCards(hand) }
}

export function PreflopQuiz() {
  const [filter, setFilter] = useState<string>('all')
  const pool = useMemo(
    () => (filter === 'all' ? ALL_SITUATIONS : [SITUATIONS_BY_ID[filter]]),
    [filter],
  )
  const [question, setQuestion] = useState<Question>(() => makeQuestion(ALL_SITUATIONS))
  const [answer, setAnswer] = useState<Action | null>(null)
  const [stats, setStats] = useState<PreflopStats>(() => loadStats().preflop)

  const isCorrect = answer !== null && question.situation.ranges[question.hand] === answer
  const correctAction = question.situation.ranges[question.hand]

  const nextQuestion = useCallback(
    (poolArg: Situation[] = pool) => {
      setQuestion(makeQuestion(poolArg))
      setAnswer(null)
    },
    [pool],
  )

  const answerQuestion = useCallback(
    (action: Action) => {
      if (answer !== null) return
      if (action === 'call' && question.situation.kind === 'RFI') return
      setAnswer(action)
      const correct = question.situation.ranges[question.hand] === action
      setStats((prev) => {
        const posStat = prev.byPosition[question.situation.hero] ?? { total: 0, correct: 0 }
        const sitStat = prev.bySituation[question.situation.id] ?? { total: 0, correct: 0 }
        const streak = correct ? prev.streak + 1 : 0
        const updated: PreflopStats = {
          total: prev.total + 1,
          correct: prev.correct + (correct ? 1 : 0),
          streak,
          bestStreak: Math.max(prev.bestStreak, streak),
          byPosition: {
            ...prev.byPosition,
            [question.situation.hero]: {
              total: posStat.total + 1,
              correct: posStat.correct + (correct ? 1 : 0),
            },
          },
          bySituation: {
            ...prev.bySituation,
            [question.situation.id]: {
              total: sitStat.total + 1,
              correct: sitStat.correct + (correct ? 1 : 0),
            },
          },
        }
        const all = loadStats()
        saveStats({ ...all, preflop: updated })
        return updated
      })
    },
    [answer, question],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (answer === null) {
        if (k === 'f') answerQuestion('fold')
        else if (k === 'c') answerQuestion('call')
        else if (k === 'r') answerQuestion('raise')
      } else if (k === ' ' || k === 'enter') {
        e.preventDefault()
        nextQuestion()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answer, answerQuestion, nextQuestion])

  const changeFilter = (id: string) => {
    setFilter(id)
    const nextPool = id === 'all' ? ALL_SITUATIONS : [SITUATIONS_BY_ID[id]]
    setQuestion(makeQuestion(nextPool))
    setAnswer(null)
  }

  const handleReset = () => {
    const fresh = resetStats()
    setStats(fresh.preflop)
  }

  const posEntries = (Object.entries(stats.byPosition) as [string, { total: number; correct: number }][]).filter(
    ([, v]) => v.total > 0,
  )

  return (
    <section className="tab">
      <div className="hud">
        <div className="hud__tile">
          <span className="hud__label">정답률</span>
          <span className="hud__value">{accuracy(stats.correct, stats.total)}%</span>
        </div>
        <div className="hud__tile">
          <span className="hud__label">정답 / 시도</span>
          <span className="hud__value">
            {stats.correct}
            <small>/{stats.total}</small>
          </span>
        </div>
        <div className="hud__tile">
          <span className="hud__label">연속 콤보</span>
          <span className={`hud__value ${stats.streak >= 3 ? 'hud__value--hot' : ''}`}>
            {stats.streak >= 3 ? '🔥 ' : ''}
            {stats.streak}
          </span>
        </div>
        <div className="hud__tile">
          <span className="hud__label">최고 기록</span>
          <span className="hud__value">{stats.bestStreak}</span>
        </div>
        <button className="hud__reset" onClick={handleReset} title="기록 초기화" aria-label="기록 초기화">
          ↺
        </button>
      </div>

      <div className="filters" role="tablist" aria-label="상황 선택">
        <button
          className={`chip ${filter === 'all' ? 'chip--on' : ''}`}
          onClick={() => changeFilter('all')}
          role="tab"
          aria-selected={filter === 'all'}
        >
          전체 랜덤
        </button>
        {ALL_SITUATIONS.map((s) => (
          <button
            key={s.id}
            className={`chip ${filter === s.id ? 'chip--on' : ''}`}
            onClick={() => changeFilter(s.id)}
            role="tab"
            aria-selected={filter === s.id}
          >
            {s.short}
          </button>
        ))}
      </div>

      <div className="panel quiz">
        <div className="quiz__head">
          <div>
            <div className="quiz__situation">
              {question.situation.title}
              <span className={`badge ${question.situation.kind === 'RFI' ? 'badge--raise' : 'badge--call'}`}>
                {question.situation.kind === 'RFI' ? 'RFI' : 'vs Open'}
              </span>
            </div>
            <div className="quiz__sub">
              {question.situation.kind === 'RFI'
                ? `${question.situation.hero}에서 첫 액션 · ${question.situation.raiseLabel}`
                : `${question.situation.villain} 오픈 ${question.situation.raiseLabel.split(' ')[0]}에 대한 ${question.situation.hero}의 대응`}
            </div>
          </div>
          <div className="quiz__hand">
            <span className="quiz__handclass">{question.hand}</span>
            <span className="quiz__handmeta">{combosOf(question.hand)} 콤보</span>
          </div>
        </div>

        <PositionTable
          hero={question.situation.hero}
          villain={question.situation.villain}
          cards={question.cards}
        />

        {answer === null ? (
          <div className="actions">
            <button className="action action--fold" onClick={() => answerQuestion('fold')}>
              <span className="action__name">Fold</span>
              <span className="action__key">F</span>
            </button>
            {question.situation.kind === 'vsOpen' && (
              <button className="action action--call" onClick={() => answerQuestion('call')}>
                <span className="action__name">Call</span>
                <span className="action__key">C</span>
              </button>
            )}
            <button className="action action--raise" onClick={() => answerQuestion('raise')}>
              <span className="action__name">{question.situation.raiseShort}</span>
              <span className="action__key">R</span>
            </button>
          </div>
        ) : (
          <div className={`feedback ${isCorrect ? 'feedback--ok' : 'feedback--no'}`}>
            <div className="feedback__head">
              <span className="feedback__verdict">{isCorrect ? '정답!' : '아쉬워요'}</span>
              <span className="feedback__detail">
                {handOfCards(question.cards)} · 정답은{' '}
                <b>{actionLabel(correctAction, question.situation)}</b>
                {answer !== correctAction && (
                  <>
                    {' '}· 내 선택 <b>{actionLabel(answer, question.situation)}</b>
                  </>
                )}
              </span>
            </div>
            <p className="feedback__note">
              {question.situation.hero} {question.situation.kind === 'RFI' ? '오픈' : '대응'} 레인지는{' '}
              {question.situation.totalPercent.toFixed(1)}%
              {question.situation.kind === 'vsOpen' &&
                ` (${question.situation.raiseShort} ${question.situation.raisePercent.toFixed(1)}% / Call ${question.situation.callPercent.toFixed(1)}%)`}
              . {question.situation.description}
            </p>
            <button className="next" onClick={() => nextQuestion()}>
              다음 문제 <span className="action__key">Space</span>
            </button>
          </div>
        )}
      </div>

      <div className="panel chart">
        <div className="chart__head">
          <h2>
            {question.situation.short} 레인지 차트
            <span className="chart__pct">{question.situation.totalPercent.toFixed(1)}%</span>
          </h2>
          <MatrixLegend situation={question.situation} />
        </div>
        <RangeMatrix situation={question.situation} highlight={question.hand} />
        <p className="chart__hint">
          대각선은 페어, 오른쪽 위는 수티드(s), 왼쪽 아래는 오프수트(o) 핸드입니다. 금색 테두리가 지금 문제의
          핸드예요.
        </p>
      </div>

      {posEntries.length > 0 && (
        <div className="panel posstats">
          <h2>포지션별 정답률</h2>
          <div className="posstats__grid">
            {posEntries.map(([pos, v]) => (
              <div className="posstats__item" key={pos}>
                <span className="posstats__pos">{pos}</span>
                <span className="posstats__pct">{accuracy(v.correct, v.total)}%</span>
                <span className="posstats__cnt">
                  {v.correct}/{v.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
