import { useEffect, useState } from 'react'
import { useGameStore, QUESTS, BADGES } from '../store/gameStore.js'

// Live crypto prices (simulated ticker — replace with real API in prod)
const CRYPTO_PRICES = [
  { sym: 'BTC', price: 6842350, change: +2.4 },
  { sym: 'ETH', price: 358120,  change: -1.1 },
  { sym: 'SOL', price: 14820,   change: +5.7 },
  { sym: 'BNB', price: 52340,   change: +0.8 },
  { sym: 'XRP', price: 48,      change: -3.2 },
]

function useClock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    let t = null
    function start() { t = setInterval(() => setTime(new Date()), 1000) }
    function stop()  { clearInterval(t); t = null }
    function onVisibility() { document.hidden ? stop() : start() }
    start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => { stop(); document.removeEventListener('visibilitychange', onVisibility) }
  }, [])
  return time
}

function StatusLabel({ status }) {
  const map = {
    'BOARDING':   { cls: 'status-boarding',  label: '● BOARDING'   },
    'ON TIME':    { cls: 'status-on-time',    label: '● ON TIME'    },
    'DELAYED':    { cls: 'status-delayed',    label: '◐ DELAYED'    },
    'CANCELLED':  { cls: 'status-cancelled',  label: '✕ CANCELLED'  },
    'LOCKED':     { cls: 'status-locked',     label: '⊘ LOCKED'     },
    'COMPLETE':   { cls: 'status-on-time',    label: '✓ COMPLETE'   },
  }
  const s = map[status] || map['LOCKED']
  return <span className={s.cls} style={{ fontSize: 11, letterSpacing: '0.1em' }}>{s.label}</span>
}

export default function DepartureBoard({ onSelectQuest, activeQuestId }) {
  const { xp, streak, earnedBadges, questProgress, completedQuests, getLevelProgress, getLevel } = useGameStore()
  const time = useClock()
  const level = getLevel()
  const progress = getLevelProgress()

  const questStatus = (q) => {
    if (completedQuests.includes(q.id)) return 'COMPLETE'
    if (q.status === 'LOCKED' && level < q.level) return 'LOCKED'
    return q.status
  }

  return (
    <div style={{ fontFamily: "'Share Tech Mono', monospace" }}>

      {/* ── TOP BAR ── */}
      <div style={{ background: '#0d0d0d', borderBottom: '1px solid #1a1a1a', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ color: '#f5c518', fontSize: 18, letterSpacing: '0.15em', fontWeight: 'bold' }}>TYA FINANCIAL TERMINAL</span>
          <span style={{ color: '#444', fontSize: 11, marginLeft: 16 }}>v1.0 // BHARAT EDITION</span>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center', fontSize: 12 }}>
          <span style={{ color: '#666' }}>{time.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}</span>
          <span style={{ color: '#00ff88', letterSpacing: '0.1em' }}>{time.toLocaleTimeString('en-IN', { hour12: false })}<span className="blink">_</span></span>
        </div>
      </div>

      {/* ── CRYPTO TICKER ── */}
      <div className="ticker-wrap">
        <div className="ticker-inner">
          {[...CRYPTO_PRICES, ...CRYPTO_PRICES].map((c, i) => (
            <span key={i} style={{ marginRight: 48 }}>
              <span style={{ color: '#888' }}>{c.sym}/INR </span>
              <span style={{ color: '#e8e8e8' }}>₹{c.price.toLocaleString('en-IN')} </span>
              <span className={c.change >= 0 ? 'crypto-up' : 'crypto-down'}>
                {c.change >= 0 ? '▲' : '▼'}{Math.abs(c.change)}%
              </span>
            </span>
          ))}
          <span style={{ color: '#444', marginRight: 48 }}>// CRYPTO IS HIGH RISK — NEVER INVEST MORE THAN YOU CAN LOSE //</span>
        </div>
      </div>

      {/* ── PLAYER STATS ROW ── */}
      <div style={{ background: '#0d0d0d', borderBottom: '1px solid #1a1a1a', padding: '12px 20px', display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <div style={{ color: '#444', fontSize: 10, letterSpacing: '0.1em', marginBottom: 2 }}>LEVEL</div>
          <div style={{ color: '#f5c518', fontSize: 20, lineHeight: 1 }}>{String(level).padStart(2, '0')}</div>
        </div>
        <div style={{ flex: 1, minWidth: 120 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#444', fontSize: 10, letterSpacing: '0.1em' }}>XP</span>
            <span style={{ color: '#666', fontSize: 10 }}>{xp} / {level * 500}</span>
          </div>
          <div className="xp-bar-track">
            <div className="xp-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div>
          <div style={{ color: '#444', fontSize: 10, letterSpacing: '0.1em', marginBottom: 2 }}>STREAK</div>
          <div style={{ color: streak >= 3 ? '#ffaa00' : '#e8e8e8', fontSize: 16 }}>
            {streak >= 3 ? '🔥' : '◈'} {streak}D
          </div>
        </div>
        <div>
          <div style={{ color: '#444', fontSize: 10, letterSpacing: '0.1em', marginBottom: 2 }}>BADGES</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {earnedBadges.length === 0
              ? <span style={{ color: '#333', fontSize: 11 }}>NONE YET</span>
              : earnedBadges.slice(-4).map(b => (
                  <span key={b} className="badge badge-gold" title={BADGES[b]?.desc}>{BADGES[b]?.icon} {BADGES[b]?.label}</span>
                ))
            }
          </div>
        </div>
      </div>

      {/* ── DEPARTURE BOARD HEADER ── */}
      <div className="board-row" style={{ background: '#0d0d0d', borderBottom: '2px solid #2a2a2a' }}>
        <span style={{ color: '#444', fontSize: 10, letterSpacing: '0.15em' }}>QUEST // FINANCIAL SKILL</span>
        <span style={{ color: '#444', fontSize: 10, letterSpacing: '0.15em' }}>MODULE</span>
        <span style={{ color: '#444', fontSize: 10, letterSpacing: '0.15em' }}>REWARD</span>
        <span style={{ color: '#444', fontSize: 10, letterSpacing: '0.15em' }}>STATUS</span>
      </div>

      {/* ── QUEST ROWS ── */}
      {QUESTS.map((q, i) => {
        const status = questStatus(q)
        const prog = questProgress[q.id] || 0
        const isActive = activeQuestId === q.id
        const isLocked = status === 'LOCKED'
        const isComplete = status === 'COMPLETE'

        return (
          <div
            key={q.id}
            className="board-row flip-in"
            style={{
              animationDelay: `${i * 60}ms`,
              cursor: isLocked ? 'not-allowed' : 'pointer',
              background: isActive ? '#0d1a12' : isComplete ? '#0a0f0a' : 'transparent',
              borderLeft: isActive ? '3px solid #00ff88' : isComplete ? '3px solid #1a3a1a' : '3px solid transparent',
              opacity: isLocked ? 0.4 : 1,
            }}
            onClick={() => !isLocked && onSelectQuest(q.id)}
          >
            <div>
              <div style={{ color: isComplete ? '#2a5a2a' : '#e8e8e8', fontSize: 13, marginBottom: 2 }}>
                {isComplete ? '✓ ' : ''}{q.code} — {q.title}
              </div>
              <div style={{ color: '#555', fontSize: 10, letterSpacing: '0.05em' }}>{q.financialSkill}</div>
              {!isLocked && !isComplete && (
                <div style={{ marginTop: 4, display: 'flex', gap: 4 }}>
                  {Array.from({ length: q.target }).map((_, j) => (
                    <div key={j} style={{
                      width: 8, height: 8,
                      background: j < prog ? '#00ff88' : '#1a1a1a',
                      border: `1px solid ${j < prog ? '#00ff88' : '#2a2a2a'}`,
                    }} />
                  ))}
                  <span style={{ color: '#444', fontSize: 9, marginLeft: 4 }}>{prog}/{q.target}</span>
                </div>
              )}
            </div>
            <span style={{ color: '#888', fontSize: 11, letterSpacing: '0.08em' }}>{q.module}</span>
            <div>
              <div style={{ color: '#f5c518', fontSize: 12 }}>+{q.xpReward} XP</div>
              <div style={{ color: '#444', fontSize: 9, marginTop: 2 }}>{BADGES[q.badge]?.icon} {BADGES[q.badge]?.label}</div>
            </div>
            <StatusLabel status={status} />
          </div>
        )
      })}

      {/* ── FOOTER ── */}
      <div style={{ padding: '10px 20px', borderTop: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#333', letterSpacing: '0.08em' }}>
        <span>INNOVATE4FINLIT // H2S NETWORK // BHARAT 2026</span>
        <span>ALL FINANCIAL DECISIONS ARE SIMULATED FOR EDUCATIONAL PURPOSES</span>
      </div>
    </div>
  )
}
