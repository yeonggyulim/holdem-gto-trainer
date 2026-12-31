import { useCallback, useEffect, useState } from 'react'
import {
  OUTS_PRESETS,
  equityFromOuts,
  evOfCall,
  potOddsRatio,
  requiredEquity,
  type Street,
} from '../lib/poker'
import { accuracy, loadStats, saveStats, type PotStats } from '../lib/storage'

const fmt = (n: number, digits = 1) => (Number.isFinite(n) ? n.toFixed(digits) : '-')

function toNumber(value: string, fallback = 0): number {
  const n = Number(value.replace(',', '.'))
  return Number.isFinite(n) ? n : fallback
}

interface CalcProps {
  pot: number
  bet: number
  outs: number
  street: Street
}

function ResultBlock({ pot, bet, outs, street }: CalcProps) {
  const req = requiredEquity(pot, bet)
  const eq = equityFromOuts(outs, street)
  const diff = eq - req
  const isCall = diff >= 0
  const ev = evOfCall(pot, bet, eq)
  const ratio = potOddsRatio(pot, bet)

  return (
    <div className="po-result">
      <div className={`po-verdict ${isCall ? 'po-verdict--call' : 'po-verdict--fold'}`}>
        <span className="po-verdict__label">판정</span>
        <span className="po-verdict__value">{isCall ? '+EV CALL' : '−EV FOLD'}</span>
        <span className="po-verdict__sub">
          승률 마진 {diff >= 0 ? '+' : ''}
          {fmt(diff)}%p · EV {ev >= 0 ? '+' : ''}
          {fmt(ev, 2)}bb
        </span>
      </div>

      <div className="po-stats">
        <div className="po-stat">
          <span className="po-stat__label">필요 승률 (팟 오즈)</span>
          <span className="po-stat__value">{fmt(req)}%</span>
          <span className="po-stat__sub">
            콜 {fmt(bet)}bb : 최종 팟 {fmt(pot + bet + bet)}bb · 배당 1 : {fmt(ratio, 2)}
          </span>
        </div>
        <div className="po-stat">
          <span className="po-stat__label">예상 에퀴티 ({street === 'flop' ? '4' : '2'}-법칙)</span>
          <span className={`po-stat__value ${isCall ? 'is-call' : 'is-fold'}`}>{fmt(eq)}%</span>
          <span className="po-stat__sub">
            아웃츠 {outs}장 · {street === 'flop' ? '플랍 → 턴/리버 (카드 2장)' : '턴 → 리버 (카드 1장)'}
          </span>
        </div>
        <div className="po-stat">
          <span className="po-stat__label">브레이크이븐 아웃츠</span>
          <span className="po-stat__value">{Array.from({ length: 22 }, (_, i) => i).find((i) => equityFromOuts(i, street) >= req) ?? "범위 밖"}장</span>
          <span className="po-stat__sub">이 승률을 넘기려면 필요한 아웃츠 수</span>
        </div>
      </div>

      <div className="po-bar" aria-hidden="true">
        <div className="po-bar__equity" style={{ width: `${Math.min(100, eq)}%` }} />
        <div className="po-bar__mark" style={{ left: `${Math.min(100, req)}%` }} />
      </div>
      <div className="po-bar__legend">
        <span>내 에퀴티 {fmt(eq)}%</span>
        <span>필요 승률 {fmt(req)}%</span>
      </div>
    </div>
  )
}

function Calculator() {
  const [pot, setPot] = useState('40')
  const [bet, setBet] = useState('12')
  const [outs, setOuts] = useState(9)
  const [street, setStreet] = useState<Street>('flop')

  const potNum = toNumber(pot)
  const betNum = toNumber(bet)
  const valid = potNum > 0 && betNum > 0

  return (
    <section className="tab">
      <div className="panel">
        <h2 className="panel__title">팟 오즈 · 아웃츠 계산기</h2>
        <div className="po-inputs">
          <label className="field">
            <span className="field__label">현재 팟 (bb)</span>
            <input
              className="field__input"
              type="number"
              inputMode="decimal"
              min={0}
              step={1}
              value={pot}
              onChange={(e) => setPot(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">상대 베팅 (bb)</span>
            <input
              className="field__input"
              type="number"
              inputMode="decimal"
              min={0}
              step={1}
              value={bet}
              onChange={(e) => setBet(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">내 아웃츠</span>
            <input
              className="field__input"
              type="number"
              inputMode="numeric"
              min={0}
              max={21}
              step={1}
              value={outs}
              onChange={(e) => setOuts(Math.max(0, Math.min(21, Math.round(toNumber(e.target.value)))))}
            />
          </label>
          <div className="field field--wide">
            <span className="field__label">스트리트</span>
            <div className="segmented">
              <button
                className={`segmented__btn ${street === 'flop' ? 'is-on' : ''}`}
                onClick={() => setStreet('flop')}
              >
                플랍 → 턴/리버
              </button>
              <button
                className={`segmented__btn ${street === 'turn' ? 'is-on' : ''}`}
                onClick={() => setStreet('turn')}
              >
                턴 → 리버
              </button>
            </div>
          </div>
        </div>

        <div className="presets">
          <span className="presets__label">아웃츠 프리셋</span>
          <div className="presets__row">
            {OUTS_PRESETS.map((p) => (
              <button
                key={p.label}
                className={`chip ${outs === p.outs ? 'chip--on' : ''}`}
                onClick={() => setOuts(p.outs)}
                title={p.hint}
              >
                {p.label} <b>{p.outs}</b>
              </button>
            ))}
          </div>
        </div>

        {valid ? (
          <ResultBlock pot={potNum} bet={betNum} outs={outs} street={street} />
        ) : (
          <p className="empty">팟과 베팅 금액을 0보다 크게 입력해 주세요.</p>
        )}

        <p className="footnote">
          4-2 법칙: 플랍에서 카드 2장을 더 볼 때는 아웃츠 × 4, 턴에서 1장만 볼 때는 아웃츠 × 2로 승률을
          근사합니다. 아웃츠가 9장을 넘으면 ×4 값이 과대평가되므로 (아웃츠 − 8)만큼 빼서 보정합니다.
        </p>
      </div>
    </section>
  )
}

interface PotScenario {
  pot: number
  bet: number
  outs: number
  street: Street
  preset: string
}

function makeScenario(): PotScenario {
  for (let i = 0; i < 60; i++) {
    const street: Street = Math.random() < 0.5 ? 'flop' : 'turn'
    const pot = Math.round(8 + Math.random() * 92)
    const bet = Math.max(1, Math.round(pot * (0.25 + Math.random()) * 2) / 2)
    const preset = OUTS_PRESETS[Math.floor(Math.random() * OUTS_PRESETS.length)]
    const req = requiredEquity(pot, bet)
    const eq = equityFromOuts(preset.outs, street)
    if (Math.abs(eq - req) >= 3) return { pot, bet, outs: preset.outs, street, preset: preset.label }
  }
  return { pot: 40, bet: 10, outs: 9, street: 'flop', preset: '플러시 드로우' }
}

export function PotOddsQuiz() {
  const [scenario, setScenario] = useState<PotScenario>(() => makeScenario())
  const [picked, setPicked] = useState<boolean | null>(null)
  const [stats, setStats] = useState<PotStats>(() => loadStats().pot)

  const req = requiredEquity(scenario.pot, scenario.bet)
  const eq = equityFromOuts(scenario.outs, scenario.street)
  const isCall = eq >= req
  const correct = picked === isCall

  const answer = useCallback(
    (call: boolean) => {
      if (picked !== null) return
      setPicked(call)
      const ok = call === isCall
      setStats((prev) => {
        const streak = ok ? prev.streak + 1 : 0
        const updated: PotStats = {
          total: prev.total + 1,
          correct: prev.correct + (ok ? 1 : 0),
          streak,
          bestStreak: Math.max(prev.bestStreak, streak),
        }
        const all = loadStats()
        saveStats({ ...all, pot: updated })
        return updated
      })
    },
    [picked, isCall],
  )

  const next = () => {
    setScenario(makeScenario())
    setPicked(null)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (picked === null) {
        if (k === 'c') answer(true)
        else if (k === 'f') answer(false)
      } else if (k === ' ' || k === 'enter') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <section className="tab">
      <div className="hud hud--pot">
        <div className="hud__tile">
          <span className="hud__label">판정 정답률</span>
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
      </div>

      <div className="panel quiz">
        <div className="quiz__head">
          <div>
            <div className="quiz__situation">
              팟 오즈 퀴즈
              <span className="badge badge--call">{scenario.street === 'flop' ? 'FLOP' : 'TURN'}</span>
            </div>
            <div className="quiz__sub">이 상황에서 콜이 +EV일까요?</div>
          </div>
          <div className="quiz__hand">
            <span className="quiz__handclass">{scenario.outs}</span>
            <span className="quiz__handmeta">아웃츠</span>
          </div>
        </div>

        <div className="po-scenario">
          <div className="po-scenario__row">
            <span className="po-scenario__label">팟</span>
            <span className="po-scenario__value">{fmt(scenario.pot, 1)} bb</span>
          </div>
          <div className="po-scenario__row">
            <span className="po-scenario__label">상대 베팅</span>
            <span className="po-scenario__value">{fmt(scenario.bet, 1)} bb</span>
          </div>
          <div className="po-scenario__row">
            <span className="po-scenario__label">내 드로우</span>
            <span className="po-scenario__value">
              {scenario.preset} ({scenario.outs} 아웃츠)
            </span>
          </div>
          <div className="po-scenario__row">
            <span className="po-scenario__label">남은 카드</span>
            <span className="po-scenario__value">
              {scenario.street === 'flop' ? '턴 + 리버 (2장)' : '리버 (1장)'}
            </span>
          </div>
        </div>

        {picked === null ? (
          <div className="actions actions--two">
            <button className="action action--call" onClick={() => answer(true)}>
              <span className="action__name">+EV 콜</span>
              <span className="action__key">C</span>
            </button>
            <button className="action action--fold" onClick={() => answer(false)}>
              <span className="action__name">−EV 폴드</span>
              <span className="action__key">F</span>
            </button>
          </div>
        ) : (
          <div className={`feedback ${correct ? 'feedback--ok' : 'feedback--no'}`}>
            <div className="feedback__head">
              <span className="feedback__verdict">{correct ? '정답!' : '아쉬워요'}</span>
              <span className="feedback__detail">
                필요 승률 <b>{fmt(req)}%</b> · 내 에퀴티 <b>{fmt(eq)}%</b> → {isCall ? '콜' : '폴드'}가
                맞습니다.
              </span>
            </div>
            <p className="feedback__note">
              {isCall
                ? `에퀴티가 필요 승률보다 ${fmt(eq - req)}%p 높습니다. 단순 모델의 기대값은 +${fmt(evOfCall(scenario.pot, scenario.bet, eq), 2)}bb로 계산됩니다.`
                : `에퀴티가 필요 승률보다 ${fmt(req - eq)}%p 부족합니다. 단순 모델의 기대값은 ${fmt(evOfCall(scenario.pot, scenario.bet, eq), 2)}bb로 계산됩니다.`}
            </p>
            <button className="next" onClick={next}>
              다음 문제 <span className="action__key">Space</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export function PotOdds() {
  const [mode, setMode] = useState<'calc' | 'quiz'>('calc')
  return (
    <section className="tab">
      <div className="segmented segmented--wide">
        <button className={`segmented__btn ${mode === 'calc' ? 'is-on' : ''}`} onClick={() => setMode('calc')}>
          계산기 모드
        </button>
        <button className={`segmented__btn ${mode === 'quiz' ? 'is-on' : ''}`} onClick={() => setMode('quiz')}>
          연습 퀴즈
        </button>
      </div>
      {mode === 'calc' ? <Calculator /> : <PotOddsQuiz />}
    </section>
  )
}
