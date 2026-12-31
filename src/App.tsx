import { useEffect, useState } from 'react'
import { PreflopQuiz } from './tabs/PreflopQuiz'
import { PotOdds } from './tabs/PotOdds'
import { RangeViewer } from './tabs/RangeViewer'

type TabId = 'preflop' | 'pot' | 'ranges'

const TABS: { id: TabId; label: string; short: string }[] = [
  { id: 'preflop', label: '프리플랍 GTO 퀴즈', short: 'GTO' },
  { id: 'pot', label: '팟 오즈 계산기', short: 'ODDS' },
  { id: 'ranges', label: '레인지 뷰어', short: 'RANGE' },
]

const TAB_KEY = 'holdem-gto-trainer/tab/v1'

function initialTab(): TabId {
  try {
    const saved = localStorage.getItem(TAB_KEY)
    if (saved === 'preflop' || saved === 'pot' || saved === 'ranges') return saved
  } catch {
    /* noop */
  }
  return 'preflop'
}

export default function App() {
  const [tab, setTab] = useState<TabId>(initialTab)

  useEffect(() => {
    document.title =
      tab === 'preflop'
        ? '프리플랍 GTO 퀴즈 · 홀덤 GTO 트레이너'
        : tab === 'pot'
          ? '팟 오즈 계산기 · 홀덤 GTO 트레이너'
          : '레인지 뷰어 · 홀덤 GTO 트레이너'
    try {
      localStorage.setItem(TAB_KEY, tab)
    } catch {
      /* noop */
    }
  }, [tab])

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand__mark" aria-hidden="true">
            ♠
          </div>
          <div className="brand__text">
            <h1>홀덤 GTO 트레이너</h1>
            <p>6-Max · 100bb · Preflop &amp; Pot Odds</p>
          </div>
        </div>

        <nav className="tabs" role="tablist" aria-label="트레이너 탭">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={`tabs__btn ${tab === t.id ? 'is-on' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <aside className="learning-note" aria-label="학습용 안내">
        <strong>학습용 홀덤 퀴즈 · 계산기</strong>
        <span>실제 베팅·상금·환전·게임머니 거래 기능은 없어요. 예제는 가상의 수치이며 실제 결과를 보장하지 않습니다.</span>
      </aside>

      {tab === 'preflop' && <PreflopQuiz />}
      {tab === 'pot' && <PotOdds />}
      {tab === 'ranges' && <RangeViewer />}

      <footer className="footer">
        6맥스 노앤티 100bb 기준 GTO 솔버 차트를 학습용으로 정리한 근사 레인지입니다. 실전 상대·스택·안티에 따라
        달라질 수 있어요.
        <br />
        기록은 이 기기의 웹 저장소에만 저장됩니다. 로그인·외부 전송은 없어요.
      </footer>
    </div>
  )
}
