import { useState, useEffect, useRef, useCallback } from 'react'
import { useGameStore, BADGES } from '../store/gameStore.js'
import { MOUNTAIN_LEVELS, WEATHER_EVENTS, SUMMIT_TOOLS, calculateCompoundScore } from '../data/mountainData.js'
import { speak } from '../sarvam.js'

// ─────────────────────────────────────────────────────────────
// PARTICLE SYSTEM — floating coins on correct answer
// ─────────────────────────────────────────────────────────────
function Particles({ active, onDone }) {
  const [particles, setParticles] = useState([])
  useEffect(() => {
    if (!active) return
    const ps = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: 40 + Math.random() * 60,
      vx: (Math.random() - 0.5) * 3,
      vy: -(2 + Math.random() * 4),
      life: 1,
      size: 10 + Math.random() * 14,
      emoji: ['🪙','💰','✨','⭐','💎'][Math.floor(Math.random() * 5)],
    }))
    setParticles(ps)
    const t = setTimeout(() => { setParticles([]); onDone?.() }, 1800)
    return () => clearTimeout(t)
  }, [active])

  if (!particles.length) return null
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2000 }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: `${p.x}%`, top: '50%',
          fontSize: p.size, animation: `particle-fly 1.6s ease-out forwards`,
          animationDelay: `${p.id * 40}ms`,
        }}>{p.emoji}</div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// FULL-SCREEN MOUNTAIN SVG — animated, layered, atmospheric
// ─────────────────────────────────────────────────────────────
function MountainScene({ currentLevel, totalLevels, onLevelClick, mountainAnswered, mountainCoins }) {
  const [climberPos, setClimberPos] = useState({ x: 18, y: 82 })
  const [prevLevel, setPrevLevel] = useState(currentLevel)
  const [animating, setAnimating] = useState(false)

  // Level positions on the mountain path (% of SVG)
  const levelPositions = [
    { x: 18, y: 82 },   // Base Camp
    { x: 30, y: 64 },   // Debt Ridge
    { x: 44, y: 46 },   // Investment Plateau
    { x: 58, y: 30 },   // Compound Peak
    { x: 50, y: 10 },   // Summit
  ]

  useEffect(() => {
    if (currentLevel !== prevLevel) {
      setAnimating(true)
      const target = levelPositions[currentLevel - 1]
      setClimberPos(target)
      setTimeout(() => { setAnimating(false); setPrevLevel(currentLevel) }, 1200)
    }
  }, [currentLevel])

  const clouds = [
    { x: 10, y: 20, w: 80, opacity: 0.06 },
    { x: 60, y: 35, w: 60, opacity: 0.04 },
    { x: 75, y: 15, w: 50, opacity: 0.05 },
  ]

  return (
    <div style={{ position: 'relative', width: '100%', background: 'linear-gradient(180deg, #050510 0%, #0a0a1a 40%, #0a0a0a 100%)', borderBottom: '1px solid #1a1a1a' }}>
      <svg viewBox="0 0 800 320" style={{ width: '100%', display: 'block' }} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050510" />
            <stop offset="60%" stopColor="#0a0a20" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </linearGradient>
          <linearGradient id="mtnBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a1a2a" />
            <stop offset="100%" stopColor="#0d0d0d" />
          </linearGradient>
          <linearGradient id="mtnMain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a2a3a" />
            <stop offset="50%" stopColor="#1a2a1a" />
            <stop offset="100%" stopColor="#111" />
          </linearGradient>
          <linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#aaaacc" stopOpacity="0.4" />
          </linearGradient>
          <radialGradient id="summitGlow" cx="50%" cy="0%" r="30%">
            <stop offset="0%" stopColor="#f5c518" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#f5c518" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="softglow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* Sky */}
        <rect width="800" height="320" fill="url(#skyGrad)" />

        {/* Stars — many, varied sizes */}
        {[
          [40,15],[120,8],[200,22],[310,6],[420,18],[530,10],[640,25],[720,12],[760,5],
          [80,30],[160,40],[260,12],[380,35],[480,8],[580,28],[680,15],[740,38],
          [20,50],[100,45],[180,55],[290,42],[400,48],[500,38],[600,52],[700,44],
        ].map(([x,y],i) => (
          <circle key={i} cx={x} cy={y} r={i%4===0?1.2:i%3===0?0.9:0.6}
            fill="#fff" opacity={0.3+Math.sin(i)*0.3}
            style={{ animation: `star-twinkle ${2+i%3}s ease-in-out infinite`, animationDelay: `${i*0.2}s` }} />
        ))}

        {/* Moon */}
        <circle cx="700" cy="40" r="18" fill="#1a1a2a" />
        <circle cx="706" cy="36" r="16" fill="#e8e8cc" opacity="0.12" />

        {/* Background mountain range */}
        <polygon points="0,320 100,180 200,220 300,140 400,200 500,120 600,170 700,100 800,160 800,320"
          fill="url(#mtnBack)" opacity="0.5" />

        {/* Summit glow */}
        <ellipse cx="400" cy="30" rx="120" ry="60" fill="url(#summitGlow)" />

        {/* Main mountain */}
        <polygon points="400,18 60,320 740,320" fill="url(#mtnMain)" />

        {/* Mountain texture lines */}
        <line x1="400" y1="18" x2="200" y2="320" stroke="#ffffff" strokeWidth="0.3" opacity="0.05" />
        <line x1="400" y1="18" x2="600" y2="320" stroke="#ffffff" strokeWidth="0.3" opacity="0.05" />
        <line x1="400" y1="18" x2="300" y2="320" stroke="#ffffff" strokeWidth="0.2" opacity="0.03" />
        <line x1="400" y1="18" x2="500" y2="320" stroke="#ffffff" strokeWidth="0.2" opacity="0.03" />

        {/* Snow cap */}
        <polygon points="400,18 355,80 445,80" fill="url(#snowGrad)" />
        <polygon points="400,18 370,65 430,65" fill="#ffffff" opacity="0.15" />

        {/* Clouds */}
        {clouds.map((c, i) => (
          <ellipse key={i} cx={`${c.x}%`} cy={`${c.y}%`} rx={c.w} ry="18"
            fill="#8888ff" opacity={c.opacity} />
        ))}

        {/* Climbing path — dashed line up the mountain */}
        <polyline
          points={levelPositions.map(p => `${p.x * 8},${p.y * 3.2}`).join(' ')}
          fill="none" stroke="#f5c518" strokeWidth="1.5" strokeDasharray="6,4" opacity="0.3" />

        {/* Level nodes */}
        {MOUNTAIN_LEVELS.map((lvl, i) => {
          const pos = levelPositions[i]
          const px = pos.x * 8, py = pos.y * 3.2
          const reached  = currentLevel > lvl.id
          const isCurrent = currentLevel === lvl.id
          const locked   = mountainCoins < lvl.coinsToUnlock
          const allDone  = lvl.questions.every(q => mountainAnswered.includes(q.id))

          return (
            <g key={lvl.id} style={{ cursor: locked ? 'not-allowed' : 'pointer' }}
              onClick={() => !locked && onLevelClick(lvl.id)}>
              {/* Glow ring for current */}
              {isCurrent && (
                <circle cx={px} cy={py} r="18" fill={lvl.color} opacity="0.12"
                  style={{ animation: 'pulse-ring 2s ease-in-out infinite' }} />
              )}
              {/* Node circle */}
              <circle cx={px} cy={py} r={isCurrent ? 10 : 7}
                fill={reached ? lvl.color : isCurrent ? '#0a0a0a' : '#0a0a0a'}
                stroke={reached ? lvl.color : isCurrent ? '#f5c518' : locked ? '#222' : '#444'}
                strokeWidth={isCurrent ? 2 : 1.5}
                filter={isCurrent ? 'url(#glow)' : undefined}
                opacity={locked ? 0.3 : 1} />
              {/* Check or lock */}
              <text x={px} y={py + 4} textAnchor="middle" fontSize={isCurrent ? 9 : 7}
                fill={reached ? '#000' : isCurrent ? '#f5c518' : locked ? '#333' : '#666'}>
                {reached ? '✓' : locked ? '⊘' : isCurrent ? '●' : '○'}
              </text>
              {/* Label */}
              <text x={px + (i < 3 ? -14 : 14)} y={py - 14} textAnchor={i < 3 ? 'end' : 'start'}
                fontSize="7" fill={isCurrent ? '#f5c518' : reached ? lvl.color : '#444'}
                fontFamily="'Share Tech Mono', monospace" letterSpacing="0.05em">
                {lvl.name}
              </text>
              {/* Altitude */}
              <text x={px + (i < 3 ? -14 : 14)} y={py - 5} textAnchor={i < 3 ? 'end' : 'start'}
                fontSize="6" fill="#333" fontFamily="monospace">
                {lvl.altitude.toLocaleString()}m
              </text>
            </g>
          )
        })}

        {/* Animated climber */}
        <g style={{
          transform: `translate(${climberPos.x * 8}px, ${climberPos.y * 3.2}px)`,
          transition: animating ? 'transform 1.2s cubic-bezier(0.34,1.56,0.64,1)' : 'none',
        }}>
          <circle cx="0" cy="-16" r="12" fill="#00ff88" opacity="0.15"
            style={{ animation: 'pulse-ring 1.5s ease-in-out infinite' }} />
          <text x="0" y="-10" textAnchor="middle" fontSize="16"
            style={{ animation: 'climber-bob 1s ease-in-out infinite' }}>🧗</text>
        </g>

        {/* Summit flag */}
        <text x="400" y="22" textAnchor="middle" fontSize="14"
          filter="url(#softglow)" style={{ animation: 'flag-wave 2s ease-in-out infinite' }}>🚩</text>

        {/* Altitude indicator */}
        <text x="790" y="15" textAnchor="end" fontSize="8" fill="#333" fontFamily="monospace">
          ALTITUDE: {MOUNTAIN_LEVELS[currentLevel-1]?.altitude.toLocaleString()}m
        </text>
      </svg>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// PIXEL BADGE — 8-bit styled badge with unlock animation
// ─────────────────────────────────────────────────────────────
function PixelBadge({ badgeId, earned }) {
  const { BADGES: _ } = { BADGES: {} }
  const info = {
    BASE_CAMPER:     { icon: '⛺', label: 'Base Camper' },
    DEBT_CLIMBER:    { icon: '🧗', label: 'Debt Climber' },
    FIRST_INVESTOR:  { icon: '📈', label: 'First Investor' },
    COMPOUND_MASTER: { icon: '💎', label: 'Compound Master' },
    SUMMIT_REACHED:  { icon: '🏔', label: 'Summit' },
    STORM_SURVIVOR:  { icon: '⛈', label: 'Storm Survivor' },
    COIN_COLLECTOR:  { icon: '🪙', label: 'Coin Collector' },
  }[badgeId] || { icon: '🎖', label: badgeId }

  return (
    <div style={{
      display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
      gap: 4, padding: '8px 10px',
      border: `1px solid ${earned ? '#f5c518' : '#1a1a1a'}`,
      background: earned ? '#0d0d00' : '#0a0a0a',
      opacity: earned ? 1 : 0.3,
      minWidth: 64, textAlign: 'center',
      animation: earned ? 'slide-up 0.4s ease-out' : 'none',
      transition: 'all 0.3s',
    }}>
      <span style={{ fontSize: 22 }}>{info.icon}</span>
      <span style={{ fontSize: 8, color: earned ? '#f5c518' : '#333', letterSpacing: '0.1em', lineHeight: 1.2 }}>
        {info.label.toUpperCase()}
      </span>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// COMPOUND GRAPH — live SVG line chart showing score growth
// ─────────────────────────────────────────────────────────────
function CompoundGraph({ coins, level, streak }) {
  const points = Array.from({ length: level }, (_, i) => {
    const c = coins * ((i + 1) / level)
    return calculateCompoundScore(c, i + 1, streak)
  })
  const max = Math.max(...points, 1)
  const W = 260, H = 70
  const pts = points.map((v, i) => {
    const x = (i / Math.max(points.length - 1, 1)) * (W - 20) + 10
    const y = H - 10 - ((v / max) * (H - 20))
    return `${x},${y}`
  }).join(' ')

  return (
    <div style={{ padding: '10px 0' }}>
      <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.12em', marginBottom: 4 }}>COMPOUND SCORE GROWTH</div>
      <svg width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id="graphGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00ff88" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f5c518" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <line x1="10" y1={H-10} x2={W-10} y2={H-10} stroke="#1a1a1a" strokeWidth="1" />
        <line x1="10" y1="10" x2="10" y2={H-10} stroke="#1a1a1a" strokeWidth="1" />
        {points.length > 1 && (
          <polyline points={pts} fill="none" stroke="url(#graphGrad)" strokeWidth="2" strokeLinejoin="round" />
        )}
        {points.map((v, i) => {
          const x = (i / Math.max(points.length - 1, 1)) * (W - 20) + 10
          const y = H - 10 - ((v / max) * (H - 20))
          return <circle key={i} cx={x} cy={y} r="3" fill="#f5c518" />
        })}
        <text x={W - 8} y={H - 12} fontSize="8" fill="#f5c518" textAnchor="end" fontFamily="monospace">
          {calculateCompoundScore(coins, level, streak).toLocaleString()}
        </text>
      </svg>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// WEATHER EVENT — full-screen challenge overlay
// ─────────────────────────────────────────────────────────────
function WeatherEvent({ event, onResolve }) {
  const [chosen, setChosen] = useState(null)

  function pick(opt, idx) {
    if (chosen !== null) return
    setChosen(idx)
    setTimeout(() => onResolve(event.id, opt.coinDelta, opt.outcome), 1800)
  }

  const outcomeColor = { great: '#00ff88', good: '#f5c518', bad: '#ff3333' }

  return (
    <div className="mm-weather-overlay">
      <div className="mm-weather-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <span style={{ fontSize: 28 }}>{event.icon}</span>
          <div>
            <div style={{ color: '#ffaa00', fontSize: 11, letterSpacing: '0.15em' }}>⚠ WEATHER EVENT</div>
            <div style={{ color: '#e8e8e8', fontSize: 15, letterSpacing: '0.08em' }}>{event.title}</div>
          </div>
        </div>
        <div style={{ color: '#aaa', fontSize: 13, lineHeight: 1.6, marginBottom: 20, borderLeft: '2px solid #ffaa00', paddingLeft: 12 }}>
          {event.description}
        </div>
        {event.options.map((opt, i) => (
          <button key={i} className="option-btn"
            disabled={chosen !== null}
            onClick={() => pick(opt, i)}
            style={chosen === i ? {
              borderColor: outcomeColor[opt.outcome] || '#444',
              color: outcomeColor[opt.outcome] || '#e8e8e8',
              background: '#111',
            } : {}}>
            {chosen === i ? `${opt.outcome === 'great' ? '✓' : opt.outcome === 'good' ? '◎' : '✗'} ` : ''}
            {opt.text}
          </button>
        ))}
        {chosen !== null && (
          <div style={{
            marginTop: 14, padding: '12px 14px',
            background: '#080808', border: `1px solid ${outcomeColor[event.options[chosen]?.outcome] || '#333'}`,
            fontSize: 12, color: '#ccc', lineHeight: 1.6,
          }}>
            <span style={{ color: outcomeColor[event.options[chosen]?.outcome], marginRight: 6 }}>
              {event.options[chosen]?.coinDelta > 0 ? `+${event.options[chosen].coinDelta} 🪙` : `${event.options[chosen]?.coinDelta} 🪙`}
            </span>
            {event.options[chosen]?.message}
          </div>
        )}
        <div style={{ marginTop: 14, fontSize: 10, color: '#444', borderTop: '1px solid #1a1a1a', paddingTop: 10 }}>
          💡 {event.financialLesson}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// COIN TOAST — floating notification
// ─────────────────────────────────────────────────────────────
function CoinToast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2400)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="mm-toast">
      <div style={{ color: '#f5c518', fontSize: 13, marginBottom: 4 }}>{message}</div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// SUMMIT TOOLS — 4 interactive financial calculators
// ─────────────────────────────────────────────────────────────
function SummitTools() {
  const [active, setActive] = useState(null)
  const [inputs, setInputs] = useState({})
  const [result, setResult] = useState(null)

  function set(k, v) { setInputs(p => ({ ...p, [k]: v })); setResult(null) }

  function calc(toolId) {
    const i = inputs
    if (toolId === 'compound-calc') {
      const p = parseFloat(i.principal || 0), r = parseFloat(i.rate || 0) / 100, n = parseInt(i.years || 0)
      const v = p * Math.pow(1 + r, n)
      setResult(`₹${p.toLocaleString()} → ₹${Math.round(v).toLocaleString()} in ${n} years`)
    } else if (toolId === 'sip-planner') {
      const goal = parseFloat(i.goal || 0), r = parseFloat(i.rate || 0) / 100 / 12, n = parseInt(i.years || 0) * 12
      const sip = r === 0 ? goal / n : (goal * r) / (Math.pow(1 + r, n) - 1)
      setResult(`Monthly SIP needed: ₹${Math.round(sip).toLocaleString()}`)
    } else if (toolId === 'debt-payoff') {
      const debt = parseFloat(i.debt || 0), r = parseFloat(i.rate || 0) / 100 / 12, emi = parseFloat(i.emi || 0)
      if (r === 0 || emi <= 0) { setResult('Enter valid values'); return }
      const months = Math.ceil(-Math.log(1 - (debt * r) / emi) / Math.log(1 + r))
      const total = emi * months
      setResult(`Paid off in ${months} months. Total paid: ₹${Math.round(total).toLocaleString()} (interest: ₹${Math.round(total - debt).toLocaleString()})`)
    } else if (toolId === 'fire-calc') {
      const exp = parseFloat(i.expenses || 0), r = parseFloat(i.rate || 4) / 100
      const corpus = exp * 12 / r
      setResult(`FIRE corpus needed: ₹${Math.round(corpus).toLocaleString()} (at ${(r * 100).toFixed(1)}% withdrawal rate)`)
    }
  }

  const tools = SUMMIT_TOOLS
  const forms = {
    'compound-calc': [
      { k: 'principal', label: 'Principal (₹)', ph: '100000' },
      { k: 'rate',      label: 'Annual Return (%)', ph: '12' },
      { k: 'years',     label: 'Years', ph: '20' },
    ],
    'sip-planner': [
      { k: 'goal',  label: 'Goal Amount (₹)', ph: '5000000' },
      { k: 'rate',  label: 'Annual Return (%)', ph: '12' },
      { k: 'years', label: 'Years', ph: '20' },
    ],
    'debt-payoff': [
      { k: 'debt', label: 'Debt Amount (₹)', ph: '200000' },
      { k: 'rate', label: 'Annual Interest (%)', ph: '18' },
      { k: 'emi',  label: 'Monthly EMI (₹)', ph: '8000' },
    ],
    'fire-calc': [
      { k: 'expenses', label: 'Monthly Expenses (₹)', ph: '40000' },
      { k: 'rate',     label: 'Withdrawal Rate (%)', ph: '4' },
    ],
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ color: '#f5c518', fontSize: 11, letterSpacing: '0.15em', marginBottom: 16 }}>
        🏔 SUMMIT TOOLS — ADVANCED CALCULATORS
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 16 }}>
        {tools.map(t => (
          <button key={t.id}
            onClick={() => { setActive(active === t.id ? null : t.id); setResult(null); setInputs({}) }}
            style={{
              background: active === t.id ? '#0d1a0d' : '#0d0d0d',
              border: `1px solid ${active === t.id ? '#00ff88' : '#1a1a1a'}`,
              color: active === t.id ? '#00ff88' : '#888',
              fontFamily: "'Share Tech Mono', monospace",
              padding: '12px', cursor: 'pointer', textAlign: 'left',
              transition: 'all 0.15s',
            }}>
            <div style={{ fontSize: 18, marginBottom: 4 }}>{t.icon}</div>
            <div style={{ fontSize: 11, letterSpacing: '0.08em' }}>{t.name}</div>
            <div style={{ fontSize: 9, color: '#444', marginTop: 2 }}>{t.desc}</div>
          </button>
        ))}
      </div>
      {active && (
        <div className="mm-tool-panel">
          <div className="mm-tool-label">{tools.find(t => t.id === active)?.name?.toUpperCase()}</div>
          {(forms[active] || []).map(f => (
            <div key={f.k} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 9, color: '#555', letterSpacing: '0.1em', marginBottom: 4 }}>{f.label}</div>
              <input className="board-input" placeholder={f.ph}
                value={inputs[f.k] || ''}
                onChange={e => set(f.k, e.target.value)}
                style={{ fontSize: 13 }} />
            </div>
          ))}
          <button className="board-btn green" style={{ marginTop: 4 }} onClick={() => calc(active)}>
            CALCULATE
          </button>
          {result && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: '#080808', border: '1px solid #00ff88', color: '#00ff88', fontSize: 13 }}>
              {result}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MAIN MONEY MOUNTAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function MoneyMountain() {
  const {
    mountainCoins, mountainLevel, mountainAnswered, weatherSurvived,
    summitReached, compoundScore, streak,
    earnCoins, resolveWeather, climbToLevel, resetMountain, earnedBadges,
    voiceAutoPlay,
  } = useGameStore()

  const [view, setView] = useState('map')          // 'map' | 'climb' | 'summit'
  const [activeLevel, setActiveLevel] = useState(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [chosen, setChosen] = useState(null)
  const [showExplain, setShowExplain] = useState(false)
  const [weatherEvent, setWeatherEvent] = useState(null)
  const [toast, setToast] = useState(null)
  const [particles, setParticles] = useState(false)
  const [particleDone, setParticleDone] = useState(false)
  const speakingRef = useRef(false)
  const [speakPlaying, setSpeakPlaying] = useState(false)

  const mountainBadges = ['BASE_CAMPER','DEBT_CLIMBER','FIRST_INVESTOR','COMPOUND_MASTER','SUMMIT_REACHED','STORM_SURVIVOR','COIN_COLLECTOR']

  function showToast(msg) {
    setToast(msg)
  }

  function triggerWeatherByAccuracy(accuracy) {
    let condition
    if (accuracy === 1.0) condition = 'high_accuracy'
    else if (accuracy >= 0.5) condition = 'medium_accuracy'
    else condition = 'low_accuracy'

    const candidates = WEATHER_EVENTS.filter(
      e => e.triggerCondition === condition && !weatherSurvived.includes(e.id)
    )
    if (candidates.length === 0) return
    const e = candidates[Math.floor(Math.random() * candidates.length)]
    if (voiceAutoPlay) speak(e.title + '. ' + e.description, 'en-IN')
    setWeatherEvent(e)
  }

  function handleLevelClick(levelId) {
    const lvl = MOUNTAIN_LEVELS.find(l => l.id === levelId)
    if (!lvl || mountainCoins < lvl.coinsToUnlock) return
    setActiveLevel(lvl)
    setCurrentQ(0)
    setChosen(null)
    setShowExplain(false)
    setView('climb')
    if (voiceAutoPlay) speak(lvl.questions[0].text, 'en-IN')
  }

  function handleAnswer(optIdx) {
    if (chosen !== null) return
    setChosen(optIdx)
    setShowExplain(true)
    const q = activeLevel.questions[currentQ]
    if (optIdx === q.correct) {
      earnCoins(q.coins, q.id)
      setParticles(true)
      showToast(`+${q.coins} 🪙 WISDOM COINS`)
    }
  }

  function handleNext() {
    const lvl = activeLevel
    const nextQ = currentQ + 1
    if (nextQ < lvl.questions.length) {
      setCurrentQ(nextQ)
      setChosen(null)
      setShowExplain(false)
    } else {
      // Level complete — compute accuracy for weather trigger
      const levelQIds = lvl.questions.map(q => q.id)
      const answeredInLevel = levelQIds.filter(id => mountainAnswered.includes(id))
      const accuracy = answeredInLevel.length / lvl.questions.length

      const nextLevel = lvl.id + 1
      if (nextLevel <= MOUNTAIN_LEVELS.length) {
        const nextLvlData = MOUNTAIN_LEVELS.find(l => l.id === nextLevel)
        if (mountainCoins >= (nextLvlData?.coinsToUnlock || 0)) {
          climbToLevel(nextLevel)
          showToast(`⛰ CLIMBED TO ${nextLvlData?.name}! +${nextLevel * 100} XP`)
        }
      }
      if (lvl.id >= 5) {
        climbToLevel(5)
        setView('summit')
      } else {
        triggerWeatherByAccuracy(accuracy)
        setView('map')
      }
    }
  }

  function handleWeatherResolve(eventId, coinDelta, outcome) {
    resolveWeather(eventId, coinDelta)
    setWeatherEvent(null)
    const msg = coinDelta > 0 ? `+${coinDelta} 🪙 SURVIVED!` : `${coinDelta} 🪙 LESSON LEARNED`
    showToast(msg)
  }

  const lvl = activeLevel
  const q = lvl ? lvl.questions[currentQ] : null
  const allLevelsDone = MOUNTAIN_LEVELS.every(l =>
    l.questions.every(q => mountainAnswered.includes(q.id))
  )

  return (
    <div className="mm-container">
      {/* Particles */}
      <Particles active={particles && !particleDone} onDone={() => { setParticles(false); setParticleDone(false) }} />

      {/* Weather overlay */}
      {weatherEvent && (
        <WeatherEvent event={weatherEvent} onResolve={handleWeatherResolve} />
      )}

      {/* Toast */}
      {toast && <CoinToast message={toast} onDone={() => setToast(null)} />}

      {/* Header */}
      <div className="mm-header">
        <div>
          <span className="mm-title">⛰ MONEY MOUNTAIN</span>
          <span className="mm-subtitle">FINANCIAL SUMMIT CHALLENGE</span>
        </div>
        <div className="mm-stats">
          <div className="mm-stat">
            <div className="mm-stat-label">COINS</div>
            <div className="mm-stat-value" style={{ color: '#f5c518' }}>🪙 {mountainCoins}</div>
          </div>
          <div className="mm-stat">
            <div className="mm-stat-label">LEVEL</div>
            <div className="mm-stat-value">{mountainLevel}/5</div>
          </div>
          <div className="mm-stat">
            <div className="mm-stat-label">SCORE</div>
            <div className="mm-stat-value" style={{ color: '#00ff88' }}>{compoundScore.toLocaleString()}</div>
          </div>
          <div className="mm-stat">
            <div className="mm-stat-label">STREAK</div>
            <div className="mm-stat-value" style={{ color: '#ffaa00' }}>🔥 {streak}</div>
          </div>
        </div>
      </div>

      {/* Compound score bar */}
      <div className="mm-compound-bar">
        <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.1em' }}>
          COMPOUND SCORE — grows exponentially as you climb higher
        </div>
        <div style={{ fontSize: 10, color: '#f5c518' }}>
          ◈ {compoundScore.toLocaleString()} PTS
        </div>
      </div>

      {/* View switcher */}
      {view !== 'summit' && (
        <div style={{ display: 'flex', borderBottom: '1px solid #111', background: '#080808' }}>
          {['map', 'climb'].map(v => (
            <button key={v}
              onClick={() => v === 'map' ? setView('map') : (activeLevel && setView('climb'))}
              style={{
                background: 'none', border: 'none', borderBottom: `2px solid ${view === v ? '#f5c518' : 'transparent'}`,
                color: view === v ? '#f5c518' : '#333',
                fontFamily: "'Share Tech Mono', monospace", fontSize: 11,
                padding: '8px 16px', cursor: 'pointer', letterSpacing: '0.1em',
              }}>
              {v === 'map' ? '🗺 MAP' : '🧗 CLIMB'}
            </button>
          ))}
          {summitReached && (
            <button onClick={() => setView('summit')}
              style={{
                background: 'none', border: 'none', borderBottom: `2px solid ${view === 'summit' ? '#f5c518' : 'transparent'}`,
                color: view === 'summit' ? '#f5c518' : '#333',
                fontFamily: "'Share Tech Mono', monospace", fontSize: 11,
                padding: '8px 16px', cursor: 'pointer', letterSpacing: '0.1em',
              }}>
              🏔 SUMMIT
            </button>
          )}
        </div>
      )}

      {/* ── MAP VIEW ── */}
      {view === 'map' && (
        <div>
          <MountainScene
            currentLevel={mountainLevel}
            totalLevels={MOUNTAIN_LEVELS.length}
            onLevelClick={handleLevelClick}
            mountainAnswered={mountainAnswered}
            mountainCoins={mountainCoins}
          />
          <div className="mm-map">
            <div style={{ fontSize: 9, color: '#333', letterSpacing: '0.12em', marginBottom: 12 }}>
              SELECT A LEVEL TO CLIMB — ANSWER QUESTIONS TO EARN WISDOM COINS
            </div>
            {MOUNTAIN_LEVELS.map(lvl => {
              const locked = mountainCoins < lvl.coinsToUnlock
              const isCurrent = mountainLevel === lvl.id
              const done = lvl.questions.every(q => mountainAnswered.includes(q.id))
              return (
                <div key={lvl.id}
                  className={`mm-level-row ${isCurrent ? 'mm-level-current' : ''} ${locked ? 'mm-level-locked' : ''}`}
                  onClick={() => !locked && handleLevelClick(lvl.id)}>
                  <div className="mm-level-icon">{lvl.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ color: isCurrent ? '#f5c518' : done ? lvl.color : '#888', fontSize: 13, letterSpacing: '0.08em' }}>
                        {lvl.name}
                      </span>
                      <span style={{ fontSize: 9, color: '#444' }}>{lvl.altitude.toLocaleString()}m</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#555', marginBottom: 6 }}>{lvl.milestone}</div>
                    <div style={{ fontSize: 10, color: '#333', lineHeight: 1.5 }}>{lvl.financialConcept}</div>
                    <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center' }}>
                      {locked && (
                        <span style={{ fontSize: 9, color: '#ff3333' }}>🔒 NEED {lvl.coinsToUnlock} 🪙</span>
                      )}
                      {done && <span style={{ fontSize: 9, color: '#00ff88' }}>✓ COMPLETE</span>}
                      {!locked && !done && (
                        <span style={{ fontSize: 9, color: '#f5c518' }}>
                          {lvl.questions.filter(q => mountainAnswered.includes(q.id)).length}/{lvl.questions.length} ANSWERED
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* FINANCIAL FORECAST panel */}
            {mountainLevel > 1 && (() => {
              const lastLvl = MOUNTAIN_LEVELS.find(l => l.id === mountainLevel - 1)
              if (!lastLvl) return null
              const answered = lastLvl.questions.filter(q => mountainAnswered.includes(q.id)).length
              const accuracy = answered / lastLvl.questions.length
              const icon = accuracy === 1 ? '☀' : accuracy >= 0.5 ? '🌤' : '⛈'
              const label = accuracy === 1 ? 'BONUS INCOMING' : accuracy >= 0.5 ? 'NEUTRAL AHEAD' : 'STORM LIKELY'
              const color = accuracy === 1 ? '#f5c518' : accuracy >= 0.5 ? '#ffaa00' : '#ff3333'
              return (
                <div className="forecast-panel" style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 9, color: '#555', letterSpacing: '0.15em', marginBottom: 6 }}>FINANCIAL FORECAST</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{icon}</span>
                    <span style={{ color, fontSize: 11, letterSpacing: '0.1em' }}>{label}</span>
                    <span style={{ color: '#444', fontSize: 9, marginLeft: 'auto' }}>ACCURACY: {Math.round(accuracy * 100)}%</span>
                  </div>
                </div>
              )
            })()}

            {/* Badges row */}
            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: 9, color: '#333', letterSpacing: '0.12em', marginBottom: 10 }}>MOUNTAIN BADGES</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {mountainBadges.map(b => (
                  <PixelBadge key={b} badgeId={b} earned={earnedBadges.includes(b)} />
                ))}
              </div>
            </div>

            {/* Compound graph */}
            {mountainCoins > 0 && (
              <div style={{ marginTop: 20, borderTop: '1px solid #111', paddingTop: 16 }}>
                <CompoundGraph coins={mountainCoins} level={mountainLevel} streak={streak} />
              </div>
            )}

            {/* Reset */}
            <div style={{ marginTop: 20, textAlign: 'right' }}>
              <button onClick={resetMountain}
                style={{ background: 'none', border: '1px solid #1a1a1a', color: '#333', fontFamily: "'Share Tech Mono', monospace", fontSize: 9, padding: '6px 12px', cursor: 'pointer', letterSpacing: '0.1em' }}
                onMouseEnter={e => { e.currentTarget.style.color = '#ff3333'; e.currentTarget.style.borderColor = '#3a1a1a' }}
                onMouseLeave={e => { e.currentTarget.style.color = '#333'; e.currentTarget.style.borderColor = '#1a1a1a' }}>
                RESET MOUNTAIN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CLIMB VIEW ── */}
      {view === 'climb' && lvl && q && (
        <div className="mm-climb">
          <div className="mm-climb-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 18, marginRight: 8 }}>{lvl.icon}</span>
                <span style={{ color: '#f5c518', fontSize: 14, letterSpacing: '0.1em' }}>{lvl.name}</span>
                <span style={{ color: '#333', fontSize: 10, marginLeft: 10 }}>{lvl.altitude.toLocaleString()}m</span>
              </div>
              <span style={{ fontSize: 10, color: '#444' }}>Q {currentQ + 1}/{lvl.questions.length}</span>
            </div>
            <div style={{ fontSize: 10, color: '#555', marginTop: 6 }}>{lvl.milestone}</div>
          </div>

          <div className="mm-question">
            <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.12em', marginBottom: 10 }}>
              QUESTION {currentQ + 1} — {q.coins} 🪙 REWARD
            </div>
            <div style={{ fontSize: 14, color: '#e8e8e8', lineHeight: 1.6, marginBottom: 20 }}>
              {q.text}
              <button
                title="Read aloud in Hindi (Sarvam AI)"
                onClick={async () => {
                  if (speakingRef.current) return
                  speakingRef.current = true
                  setSpeakPlaying(true)
                  await speak(q.text, 'hi-IN')
                  speakingRef.current = false
                  setSpeakPlaying(false)
                }}
                style={{ marginLeft: 10, background: 'transparent', border: `1px solid ${speakPlaying?'#f5c518':'#f5c51844'}`, color: speakPlaying?'#f5c518':'#f5c51888', fontSize: 12, padding: '2px 8px', cursor: speakPlaying?'default':'pointer', verticalAlign: 'middle', fontFamily: 'inherit', transition: 'all 0.15s' }}
              >{speakPlaying ? '⏸' : '🔊'}</button>
            </div>
            {q.options.map((opt, i) => (
              <button key={i} className="option-btn"
                disabled={chosen !== null}
                onClick={() => handleAnswer(i)}
                style={chosen !== null ? {
                  borderColor: i === q.correct ? '#00ff88' : i === chosen ? '#ff3333' : '#1a1a1a',
                  color: i === q.correct ? '#00ff88' : i === chosen ? '#ff3333' : '#333',
                  background: i === q.correct ? '#0d1a0d' : i === chosen ? '#1a0d0d' : '#0a0a0a',
                } : {}}>
                <span style={{ color: '#444', marginRight: 8 }}>{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            ))}
            {showExplain && (
              <div style={{
                marginTop: 12, padding: '14px 16px',
                background: '#080808',
                border: `1px solid ${chosen === q.correct ? '#00ff88' : '#ff3333'}`,
                fontSize: 12, color: '#aaa', lineHeight: 1.7,
              }}>
                <span style={{ color: chosen === q.correct ? '#00ff88' : '#ff3333', marginRight: 6 }}>
                  {chosen === q.correct ? '✓ CORRECT' : '✗ INCORRECT'}
                </span>
                {q.explanation}
              </div>
            )}
            {showExplain && (
              <button className="board-btn" style={{ marginTop: 14 }} onClick={handleNext}>
                {currentQ + 1 < lvl.questions.length ? 'NEXT QUESTION →' : lvl.id >= 5 ? '🏔 REACH SUMMIT' : '⛰ CONTINUE CLIMBING →'}
              </button>
            )}
          </div>

          <button onClick={() => setView('map')}
            style={{ background: 'none', border: 'none', color: '#333', fontFamily: "'Share Tech Mono', monospace", fontSize: 10, padding: '12px 0', cursor: 'pointer', letterSpacing: '0.08em' }}>
            ← BACK TO MAP
          </button>
        </div>
      )}

      {/* ── SUMMIT VIEW ── */}
      {view === 'summit' && (
        <div>
          <div style={{ textAlign: 'center', padding: '40px 20px 20px', borderBottom: '1px solid #111' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🏔</div>
            <div style={{ color: '#f5c518', fontSize: 18, letterSpacing: '0.2em', marginBottom: 6 }}>SUMMIT REACHED</div>
            <div style={{ color: '#555', fontSize: 11, marginBottom: 20 }}>8,848m — FINANCIAL FREEDOM UNLOCKED</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#f5c518', fontSize: 22 }}>🪙 {mountainCoins}</div>
                <div style={{ color: '#444', fontSize: 9, letterSpacing: '0.1em' }}>WISDOM COINS</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#00ff88', fontSize: 22 }}>{compoundScore.toLocaleString()}</div>
                <div style={{ color: '#444', fontSize: 9, letterSpacing: '0.1em' }}>COMPOUND SCORE</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#ffaa00', fontSize: 22 }}>🔥 {streak}</div>
                <div style={{ color: '#444', fontSize: 9, letterSpacing: '0.1em' }}>DAY STREAK</div>
              </div>
            </div>
          </div>
          <SummitTools />
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ fontSize: 9, color: '#333', letterSpacing: '0.12em', marginBottom: 10 }}>BADGES EARNED</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {mountainBadges.map(b => (
                <PixelBadge key={b} badgeId={b} earned={earnedBadges.includes(b)} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
