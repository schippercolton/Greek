import React from 'react'
import { Home } from './components/Home'
import { Game } from './components/Game'
import { GameDragAndDrop } from './components/GameDragAndDrop'
import { Learn } from './components/Learn'
import { Speedrun } from './components/Speedrun'
import { FirstDeclensionLearn } from './components/FirstDeclensionLearn'
import { FirstDeclensionGame } from './components/FirstDeclensionGame'
import { OmegaVerbsLearn } from './components/OmegaVerbsLearn'
import { OmegaVerbsGame } from './components/OmegaVerbsGame'
import { VocabLearn } from './components/VocabLearn'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Effects } from './game/Effects'
import { RANKS, rankOf, toggleSound, useKleos } from './game/kleos'
import { sections, type Tab } from './sections'
import { Backdrop } from './world/Backdrop'
import './App.css'

const Glory = () => {
  const { points, streak, sound } = useKleos()
  const rank = rankOf(points), next = RANKS[rank + 1]
  const filled = next ? (points - RANKS[rank].at) / (next.at - RANKS[rank].at) : 1
  return (
    <div className="glory">
      {streak > 1 && <span key={streak} className="streak" title="Right answers in a row">{streak}×</span>}
      <div title={next ? `${next.at - points} to ${next.name}` : 'Highest rank'}>
        <b>{RANKS[rank].greek}</b>
        <span className="sr-only"> ({RANKS[rank].name}) </span>
        <span>{points}</span>
        <i><i style={{ transform: `scaleX(${filled})` }} /></i>
      </div>
      <button onClick={toggleSound} aria-pressed={sound} aria-label="Lyre sounds" title={sound ? 'Mute the lyre' : 'Unmute the lyre'}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M5 3c0 5 3 6 3 10a4 4 0 0 0 8 0c0-4 3-5 3-10M6.5 7h11M10.5 7v9M13.5 7v9M12 17v4M8.5 21h7" />
          {!sound && <path d="M3 21L21 3" strokeWidth="2.4" />}
        </svg>
      </button>
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = React.useState<Tab>('home')
  const [openMenu, setOpenMenu] = React.useState<string | null>(null)
  const nav = React.useRef<HTMLElement>(null)

  const open = (tab: Tab) => {
    setActiveTab(tab)
    setOpenMenu(null)
    window.scrollTo({ top: 0 })
  }

  // Panels lean toward the pointer, and the light on them follows
  React.useEffect(() => {
    const root = document.documentElement.style
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      root.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
      root.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
    }
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !nav.current?.contains(e.target as Node)) setOpenMenu(null)
    }
    addEventListener('pointermove', move)
    addEventListener('pointerdown', close)
    addEventListener('keydown', close)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', close)
      removeEventListener('keydown', close)
    }
  }, [])

  return (
    <>
      <Backdrop view={activeTab} />
      <div className={`app ${activeTab === 'home' ? 'at-home' : ''}`}>
        <ErrorBoundary>
          <nav className="lintel" ref={nav}>
            <button onClick={() => open('home')} className={activeTab === 'home' ? 'active' : ''}>Home</button>
            {sections.map(({ title, items }) => {
              const active = items.some((i) => i.tab === activeTab)
              if (items.length === 1) {
                return <button key={title} onClick={() => open(items[0].tab)} className={active ? 'active' : ''}>{title}</button>
              }
              const expanded = openMenu === title
              return (
                <div key={title}>
                  <button onClick={() => setOpenMenu(expanded ? null : title)} className={active ? 'active' : ''} aria-expanded={expanded}>
                    {title}
                    <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1.5l5 5 5-5" /></svg>
                  </button>
                  {expanded && (
                    <div className="menu">
                      {items.map((i) => (
                        <button key={i.tab} onClick={() => open(i.tab)} className={i.tab === activeTab ? 'active' : ''}>{i.label}</button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
            <Glory />
          </nav>

          <main key={activeTab} className="arrive">
            {activeTab === 'home' && <Home onOpen={open} />}
            {activeTab === 'learn' && <Learn />}
            {activeTab === 'game' && <Game />}
            {activeTab === 'gamedrag' && <GameDragAndDrop />}
            {activeTab === 'speedrun' && <Speedrun />}
            {activeTab === 'firstDeclLearn' && <FirstDeclensionLearn />}
            {activeTab === 'firstDeclGame' && <FirstDeclensionGame />}
            {activeTab === 'omegaVerbLearn' && <OmegaVerbsLearn />}
            {activeTab === 'omegaVerbGame' && <OmegaVerbsGame />}
            {activeTab === 'vocab' && <VocabLearn />}
          </main>
        </ErrorBoundary>
      </div>
      <Effects />
    </>
  )
}

export default App
