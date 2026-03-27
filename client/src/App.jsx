import { useState, useEffect, useRef, useCallback } from 'react'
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

// ── IndexedDB sync queue helpers ─────────────────────────────
const IDB_NAME = 'tya-sync-queue'
const IDB_STORE = 'events'
const IDB_VERSION = 1
const MAX_QUEUE = 500

let _db = null

function openDB() {
  return new Promise((resolve, reject) => {
    if (_db) { resolve(_db); return }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION)
    req.onupgradeneeded = e => {
      const db = e.target.result
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id', autoIncrement: true })
      }
    }
    req.onsuccess = e => { _db = e.target.result; resolve(_db) }
    req.onerror = () => reject(req.error)
  })
}

export async function writeQueueEvent(event) {
  try {
    const db = await openDB()
    const tx = db.transaction(IDB_STORE, 'readwrite')
    const store = tx.objectStore(IDB_STORE)

    // Check count — if at cap, delete oldest
    const countReq = store.count()
    await new Promise(res => { countReq.onsuccess = res })
    if (countReq.result >= MAX_QUEUE) {
      const cursor = store.openCursor()
      await new Promise(res => {
        cursor.onsuccess = e => {
          if (e.target.result) { e.target.result.delete(); res() }
          else res()
        }
      })
    }

    store.add({ ...event, status: 'pending', retries: 0 })
    await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = rej })
  } catch (err) {
    // Graceful degradation — IndexedDB unavailable (private browsing etc.)
    console.warn('[idb] writeQueueEvent failed:', err?.message)
  }
}

async function getPendingEvents() {
  try {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly')
      const store = tx.objectStore(IDB_STORE)
      const req = store.getAll()
      req.onsuccess = () => {
        const pending = req.result
          .filter(e => e.status === 'pending')
          .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
        resolve(pending)
      }
      req.onerror = () => reject(req.error)
    })
  } catch { return [] }
}

async function deleteEvent(id) {
  try {
    const db = await openDB()
    const tx = db.transaction(IDB_STORE, 'readwrite')
    tx.objectStore(IDB_STORE).delete(id)
  } catch {}
}

async function markEventFailed(id) {
  try {
    const db = await openDB()
    const tx = db.transaction(IDB_STORE, 'readwrite')
    const store = tx.objectStore(IDB_STORE)
    const req = store.get(id)
    req.onsuccess = () => {
      if (req.result) store.put({ ...req.result, status: 'failed' })
    }
  } catch {}
}

async function incrementRetry(id) {
  try {
    const db = await openDB()
    const tx = db.transaction(IDB_STORE, 'readwrite')
    const store = tx.objectStore(IDB_STORE)
    const req = store.get(id)
    req.onsuccess = () => {
      if (req.result) {
        const updated = { ...req.result, retries: (req.result.retries || 0) + 1 }
        if (updated.retries >= 3) updated.status = 'failed'
        store.put(updated)
      }
    }
  } catch {}
}

// ─────────────────────────────────────────────────────────────

export default function App() {
  const [activeQuest, setActiveQuest] = useState(null)
  const [mode, setMode] = useState('terminal')
  const [lang, setLang] = useState('en')
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [backOnlineToast, setBackOnlineToast] = useState(false)

  const {
    setActiveQuest: storeSetActive,
    mountainCoins, compoundScore, arenaCoins,
    playerProfile, setProfile, addXP,
  } = useGameStore()

  // Initialise IndexedDB on mount
  useEffect(() => {
    openDB().catch(err => console.warn('[idb] init failed:', err?.message))
  }, [])

  // Queue replay on reconnect
  const replayQueue = useCallback(async () => {
    const events = await getPendingEvents()
    for (const event of events) {
      try {
        const res = await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(event),
        })
        if (res.ok) {
          await deleteEvent(event.id)
        } else {
          await incrementRetry(event.id)
        }
      } catch {
        await incrementRetry(event.id)
      }
    }
  }, [])

  // Track online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setBackOnlineToast(true)
      setTimeout(() => setBackOnlineToast(false), 3000)
      replayQueue()
    }
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [replayQueue])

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

      {/* ── BACK ONLINE TOAST ── */}
      {backOnlineToast && (
        <div className="back-online-toast">
          🟢 Back online — syncing progress...
        </div>
      )}

      {/* ── OFFLINE BANNER ── */}
      {!isOnline && (
        <div style={{
          background: '#0a1a0a', borderBottom: '1px solid #00ff88',
          padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10,
          fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: '#00ff88',
          letterSpacing: '0.15em',
        }}>
          <span style={{ animation: 'pulse 2s ease-in-out infinite' }}>●</span>
          OFFLINE MODE — ALL CONTENT AVAILABLE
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

          {/* Offline dot */}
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
        <FinanceDashboard lang={lang} isOnline={isOnline} />
      ) : activeQuest ? (
        <Simulation questId={activeQuest} onBack={handleBack} lang={lang} isOnline={isOnline} />
      ) : (
        <DepartureBoard onSelectQuest={handleSelectQuest} activeQuestId={activeQuest} />
      )}
    </div>
  )
}
