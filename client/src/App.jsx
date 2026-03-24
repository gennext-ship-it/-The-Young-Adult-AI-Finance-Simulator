import { useState, useEffect } from 'react'
import DepartureBoard from './components/DepartureBoard.jsx'
import Simulation from './components/Simulation.jsx'
import MoneyMountain from './components/MoneyMountain.jsx'
import FinanceArena from './components/FinanceArena.jsx'
import FinanceDashboard from './components/FinanceDashboard.jsx'
import Onboarding from './components/Onboarding.jsx'
import { useGameStore } from './store/gameStore.js'
import { STRINGS } from './i18n.js'

// Clear stale auth tokens
localStorage.removeItem('tya_token')
localStorage.removeItem('tya_user')

// Register service worker for PWA / offline support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

export default function App() {
  const [activeQuest, setActiveQuest] = useState(null)
  const [mode, setMode] = useState('terminal')
  const [lang, setLang] = useState('en')
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  const {
    setActiveQuest: storeSetActive,
    mountainCoins, compoundScore, arenaCoins,
    playerProfile, setProfile, addXP,
  } = useGameStore()

  // Track online/offline status
  useEffect(() => {
    const on  = () => setIsOnline(true)
    const off = () => setIsOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  const s = STRINGS[lang] || STRINGS.en
  const toggleLang = () => setLang(l => l === 'en' ? 'hi' : 'en')

  // Show onboarding on first visit
  if (!playerProfile) {
    return (
      <Onboarding
        lang={lang}
        onLangToggle={toggleLang}
        onComplete={(p) => { setProfile(p); addXP(p.xpBonus) }}
      />
    )
  }

  function handleSelectQuest(questId) { setActiveQuest(questId); storeSetActive(questId) }
  function handleBack() { setActiveQuest(null); storeSetActive(null) }

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* ── OFFLINE BANNER ── */}
      {!isOnline && (
        <div style={{
          background: '#0a1a0a', borderBottom: '1px solid #00ff88',
          padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10,
          fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#00ff88',
          letterSpacing: '0.15em',
        }}>
          <span style={{ animation: 'pulse 2s ease-in-out infinite' }}>●</span>
          {s.offline} — ARENA &amp; MOUNTAIN FULLY PLAYABLE
        </div>
      )}

      {/* ── TOP NAV ── */}
      <div style={{
        fontFamily: "'Share Tech Mono', monospace",
        background: '#080808', borderBottom: '1px solid #111',
        padding: '0 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'stretch',
      }}>
        <div style={{ display: 'flex' }}>
          <button className={`mode-tab ${mode === 'terminal' ? 'active' : ''}`}
            onClick={() => { setMode('terminal'); handleBack() }}>
            {s.terminal}
          </button>
          <button className={`mode-tab ${mode === 'mountain' ? 'active' : ''}`}
            onClick={() => setMode('mountain')}>
            {s.mountain}
            {mountainCoins > 0 && <span style={{ marginLeft: 8, color: '#f5c518', fontSize: 10 }}>🪙{mountainCoins}</span>}
          </button>
          <button className={`mode-tab ${mode === 'arena' ? 'active' : ''}`}
            onClick={() => setMode('arena')}>
            {s.arena}
            {arenaCoins > 0 && <span style={{ marginLeft: 6, color: '#ffaa00', fontSize: 10 }}>🪙{arenaCoins}</span>}
          </button>
          <button className={`mode-tab ${mode === 'intel' ? 'active' : ''}`}
            onClick={() => setMode('intel')}>
            {s.intel}
          </button>
        </div>

        {/* Right side: scores + offline dot + lang toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 10 }}>
          {compoundScore > 0 && <span style={{ color: '#00ff88' }}>◈ {compoundScore.toLocaleString()} PTS</span>}
          {arenaCoins > 0 && <span style={{ color: '#ffaa00' }}>🪙 {arenaCoins}</span>}

          {/* Offline dot — always visible, green=online amber=offline */}
          <span title={isOnline ? 'Online' : 'Offline — PWA mode'} style={{
            fontSize: 8, color: isOnline ? '#00ff88' : '#ffaa00',
            letterSpacing: '0.1em', border: `1px solid ${isOnline ? '#00ff8844' : '#ffaa0044'}`,
            padding: '3px 8px',
          }}>
            {isOnline ? '● ONLINE' : '📡 OFFLINE'}
          </span>

          {/* Lang toggle */}
          <button onClick={toggleLang} style={{
            background: 'transparent', border: '1px solid #f5c51866',
            color: '#f5c518', fontFamily: "'Share Tech Mono', monospace",
            fontSize: 10, padding: '4px 10px', cursor: 'pointer', letterSpacing: '0.08em',
          }}>
            {s.langToggle}
          </button>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      {mode === 'mountain' ? (
        <MoneyMountain lang={lang} />
      ) : mode === 'arena' ? (
        <FinanceArena onExit={() => setMode('terminal')} lang={lang} />
      ) : mode === 'intel' ? (
        <FinanceDashboard lang={lang} />
      ) : activeQuest ? (
        <Simulation questId={activeQuest} onBack={handleBack} lang={lang} />
      ) : (
        <DepartureBoard onSelectQuest={handleSelectQuest} activeQuestId={activeQuest} />
      )}
    </div>
  )
}
