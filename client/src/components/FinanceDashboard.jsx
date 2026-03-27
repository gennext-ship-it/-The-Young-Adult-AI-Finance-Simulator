import { useState, useEffect } from 'react'
import { useGameStore } from '../store/gameStore.js'

// ─── SIMULATED LIVE MARKET DATA ───────────────────────────────
// In production: replace with RBI API, NSE/BSE feed, CoinGecko
const MARKET_DATA = {
  rbi: {
    repoRate: 6.50,
    reverseRepo: 3.35,
    crrRate: 4.50,
    slfRate: 6.75,
    lastUpdated: 'Feb 2025',
    note: 'RBI held rates — inflation at 4.8%',
  },
  bankFDs: [
    { bank: 'SBI',          rate: 7.10, tenure: '1–2 yr',  type: 'PSU',     trending: true  },
    { bank: 'HDFC Bank',    rate: 7.40, tenure: '15 mo',   type: 'Private', trending: true  },
    { bank: 'ICICI Bank',   rate: 7.25, tenure: '15 mo',   type: 'Private', trending: false },
    { bank: 'Axis Bank',    rate: 7.20, tenure: '1 yr',    type: 'Private', trending: false },
    { bank: 'Kotak Bank',   rate: 7.40, tenure: '390 days',type: 'Private', trending: true  },
    { bank: 'IndusInd',     rate: 7.75, tenure: '1–2 yr',  type: 'Private', trending: false },
    { bank: 'IDFC First',   rate: 7.90, tenure: '500 days',type: 'Private', trending: true  },
    { bank: 'Small Finance', rate: 9.00, tenure: '1 yr',   type: 'SFB',     trending: false },
  ],
  crypto: [
    { sym: 'BTC',  name: 'Bitcoin',  price: 6842350, change: +2.4,  risk: 'HIGH',   trend: '↑' },
    { sym: 'ETH',  name: 'Ethereum', price: 358120,  change: -1.1,  risk: 'HIGH',   trend: '↓' },
    { sym: 'SOL',  name: 'Solana',   price: 14820,   change: +5.7,  risk: 'V.HIGH', trend: '↑' },
    { sym: 'BNB',  name: 'BNB',      price: 52340,   change: +0.8,  risk: 'HIGH',   trend: '↑' },
    { sym: 'XRP',  name: 'Ripple',   price: 48,      change: -3.2,  risk: 'HIGH',   trend: '↓' },
    { sym: 'USDT', name: 'Tether',   price: 84,      change: +0.01, risk: 'LOW',    trend: '→' },
  ],
  mutualFunds: [
    { name: 'Nifty 50 Index',      category: 'EQUITY',  returns1y: 18.4, returns3y: 14.2, risk: 'MOD',  trending: true  },
    { name: 'Flexi Cap Fund',      category: 'EQUITY',  returns1y: 22.1, returns3y: 16.8, risk: 'MOD',  trending: true  },
    { name: 'Small Cap Fund',      category: 'EQUITY',  returns1y: 31.2, returns3y: 24.1, risk: 'HIGH', trending: false },
    { name: 'Liquid Fund',         category: 'DEBT',    returns1y: 7.2,  returns3y: 6.8,  risk: 'LOW',  trending: false },
    { name: 'Corporate Bond Fund', category: 'DEBT',    returns1y: 8.1,  returns3y: 7.4,  risk: 'LOW',  trending: true  },
    { name: 'Gold ETF',            category: 'GOLD',    returns1y: 14.6, returns3y: 11.2, risk: 'MOD',  trending: true  },
    { name: 'ELSS Tax Saver',      category: 'EQUITY',  returns1y: 19.8, returns3y: 15.6, risk: 'MOD',  trending: true  },
  ],
  govtSchemes: [
    { name: 'PPF',   rate: 7.10, tenure: '15 yr', taxBenefit: '80C', safe: true  },
    { name: 'NPS',   rate: '10–12% (market)', tenure: 'Till 60', taxBenefit: '80CCD', safe: true  },
    { name: 'SSY',   rate: 8.20, tenure: '21 yr', taxBenefit: '80C', safe: true  },
    { name: 'NSC',   rate: 7.70, tenure: '5 yr',  taxBenefit: '80C', safe: true  },
    { name: 'SCSS',  rate: 8.20, tenure: '5 yr',  taxBenefit: '80C', safe: true  },
  ],
}

// ─── CONCEPT TIPS — Mario power-up style ─────────────────────
export const CONCEPT_TIPS = {
  BUDGET: {
    icon: '💰', color: '#00ff88', world: 'WORLD 1',
    title: 'BUDGET POWER-UP',
    tip: 'The 50/30/20 rule: 50% needs, 30% wants, 20% savings. Automate your savings on payday — pay yourself first.',
    powerUp: 'BUDGET SHIELD',
    mechanic: 'Correct budget decisions = +ARMOR. Wrong = drain.',
    fact: 'People who budget save 3× more than those who don\'t.',
  },
  SAVINGS: {
    icon: '🏦', color: '#4a9aff', world: 'WORLD 1',
    title: 'SAVINGS POWER-UP',
    tip: 'Emergency fund = 3–6 months of expenses in a liquid FD. This is your financial respawn point.',
    powerUp: 'RESPAWN COIN',
    mechanic: 'Emergency fund = extra life in real life.',
    fact: '78% of Indians have less than 1 month emergency savings.',
  },
  DEBT: {
    icon: '⚔️', color: '#ff6633', world: 'WORLD 2',
    title: 'DEBT SLAYER',
    tip: 'Debt avalanche: attack highest interest first. Credit card at 36% p.a. is the final boss of personal finance.',
    powerUp: 'DEBT SWORD',
    mechanic: 'Each debt cleared = XP multiplier boost.',
    fact: 'Paying ₹1L credit card debt saves ₹36,000/year in interest.',
  },
  'UPI SCAM': {
    icon: '🔒', color: '#ff0044', world: 'WORLD 2',
    title: 'SCAM SHIELD',
    tip: 'You NEVER need a PIN to RECEIVE money. Any request for PIN/OTP to receive = 100% scam. Block immediately.',
    powerUp: 'FRAUD SHIELD',
    mechanic: 'Detect scams = critical hit. Miss = armor damage.',
    fact: 'UPI fraud losses in India: ₹1,457 crore in FY2024.',
  },
  INVEST: {
    icon: '📈', color: '#f5c518', world: 'WORLD 3',
    title: 'INVEST POWER-UP',
    tip: 'SIP = Systematic Investment Plan. ₹5,000/month at 12% for 20 years = ₹49.9 lakh. Start today, not tomorrow.',
    powerUp: 'COMPOUND STAR',
    mechanic: 'Early investment = exponential score growth.',
    fact: 'Nifty 50 has returned ~14% CAGR over 20 years.',
  },
  COMPOUND: {
    icon: '💎', color: '#aa88ff', world: 'WORLD 3',
    title: 'COMPOUND MAGIC',
    tip: 'Rule of 72: divide 72 by your return rate to find doubling time. At 12%, money doubles every 6 years.',
    powerUp: 'DOUBLE COIN',
    mechanic: 'Combo streak = compound multiplier on score.',
    fact: '₹1 lakh at 12% for 30 years = ₹29.96 lakh. Time is the cheat code.',
  },
  'CRYPTO RISK': {
    icon: '₿', color: '#ff6633', world: 'WORLD 4',
    title: 'CRYPTO INTEL',
    tip: 'Crypto has no floor. BTC dropped 80% in 2018, 65% in 2022. Never invest more than 5% of portfolio.',
    powerUp: 'VOLATILITY ARMOR',
    mechanic: 'High risk = high reward OR instant game over.',
    fact: 'SEBI recommends max 5% crypto allocation for retail investors.',
  },
  INSURANCE: {
    icon: '🛡', color: '#00ff88', world: 'WORLD 2',
    title: 'INSURANCE SHIELD',
    tip: 'Term insurance: ₹1 crore cover for ~₹8,000/year at age 25. Endowment gives same cover for ₹80,000/year.',
    powerUp: 'LIFE SHIELD',
    mechanic: 'Insurance = permanent armor in the game of life.',
    fact: 'Only 3.2% of Indians have adequate life insurance coverage.',
  },
  TAX: {
    icon: '📋', color: '#4a9aff', world: 'WORLD 3',
    title: 'TAX HACK',
    tip: 'Section 80C: save up to ₹46,800 in tax by investing ₹1.5L in ELSS, PPF, or NPS. Tax saved = free money.',
    powerUp: 'TAX COIN',
    mechanic: 'Tax saved = bonus coins added to your wallet.',
    fact: 'ELSS funds give 80C benefit + equity returns (~15% CAGR historically).',
  },
  FIRE: {
    icon: '🔥', color: '#ff6633', world: 'WORLD 4',
    title: 'FIRE MISSION',
    tip: 'FIRE = Financial Independence, Retire Early. Save 50–70% of income. 4% rule: corpus = 25× annual expenses.',
    powerUp: 'FREEDOM KEY',
    mechanic: 'Reach FIRE = unlock the final world.',
    fact: 'To retire on ₹50k/month, you need ₹1.5 crore invested.',
  },
  RISK: {
    icon: '⚖️', color: '#ffaa00', world: 'WORLD 3',
    title: 'RISK RADAR',
    tip: 'Higher return = higher risk. NBFC FDs at 14% are NOT insured by DICGC. Bank FDs up to ₹5L are insured.',
    powerUp: 'RISK SCANNER',
    mechanic: 'Identify risk correctly = critical hit bonus.',
    fact: 'DICGC insures bank deposits up to ₹5 lakh per bank per depositor.',
  },
  SCAM: {
    icon: '🚨', color: '#ff0044', world: 'BOSS',
    title: 'BOSS INTEL',
    tip: 'Advance fee fraud: they promise big reward, ask small fee first. The fee is the scam. Report: cybercrime.gov.in',
    powerUp: 'BOSS BREAKER',
    mechanic: 'Boss rounds = 3× XP + 3× coins if correct.',
    fact: 'India lost ₹7,061 crore to cyber fraud in 2023 (MHA data).',
  },
  'MARKET CRASH': {
    icon: '📉', color: '#ff0044', world: 'BOSS',
    title: 'CRASH PROTOCOL',
    tip: 'Market crashes are buying opportunities for long-term investors. Nifty recovered 100%+ after every crash in history.',
    powerUp: 'CRASH SHIELD',
    mechanic: 'Stay calm in crash = massive XP reward.',
    fact: 'Investors who held through 2020 COVID crash saw 100% recovery in 12 months.',
  },
  'DEFI TRAP': {
    icon: '⚡', color: '#ff0044', world: 'BOSS',
    title: 'DEFI DANGER',
    tip: '200% APY is mathematically impossible to sustain. DeFi rug pulls stole $2.8B globally in 2023. Avoid unaudited protocols.',
    powerUp: 'RUG PULL DETECTOR',
    mechanic: 'Detect DeFi trap = legendary reward.',
    fact: 'Top DeFi rug pulls: Squid Game token (-99.99%), OneCoin ($4B fraud).',
  },
}

// ─── MINI SPARKLINE ───────────────────────────────────────────
function Sparkline({ data, color, width = 80, height = 28 }) {
  if (!data || data.length < 2) return null
  const min = Math.min(...data), max = Math.max(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 4) - 2
    return `${x},${y}`
  }).join(' ')
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx={pts.split(' ').pop().split(',')[0]} cy={pts.split(' ').pop().split(',')[1]} r="2.5" fill={color} />
    </svg>
  )
}

// ─── METRIC CARD ──────────────────────────────────────────────
function MetricCard({ label, value, sub, color, trend, sparkData, icon }) {
  return (
    <div style={{ background: '#0a0a0a', border: '1px solid #1a1a1a', padding: '14px 16px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.12em' }}>{label}</div>
        <span style={{ fontSize: 14 }}>{icon}</span>
      </div>
      <div style={{ color, fontSize: 22, letterSpacing: '0.05em', lineHeight: 1, marginBottom: 4 }}>{value}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 9, color: '#555' }}>{sub}</div>
        {trend && (
          <span style={{ fontSize: 10, color: trend > 0 ? '#00ff88' : trend < 0 ? '#ff3333' : '#ffaa00' }}>
            {trend > 0 ? '▲' : trend < 0 ? '▼' : '→'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      {sparkData && (
        <div style={{ marginTop: 8 }}>
          <Sparkline data={sparkData} color={color} />
        </div>
      )}
    </div>
  )
}

// ─── SECTION HEADER ───────────────────────────────────────────
function SectionHeader({ icon, title, sub }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid #111' }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <div>
        <div style={{ color: '#e8e8e8', fontSize: 12, letterSpacing: '0.12em' }}>{title}</div>
        {sub && <div style={{ color: '#444', fontSize: 9, letterSpacing: '0.1em', marginTop: 1 }}>{sub}</div>}
      </div>
    </div>
  )
}

// ─── RISK PILL ────────────────────────────────────────────────
function RiskPill({ risk }) {
  const c = { LOW: '#00ff88', MOD: '#ffaa00', MEDIUM: '#ffaa00', HIGH: '#ff6633', 'V.HIGH': '#ff0044' }
  return (
    <span style={{ fontSize: 8, padding: '2px 6px', border: `1px solid ${c[risk] || '#444'}`, color: c[risk] || '#444', letterSpacing: '0.1em' }}>
      {risk}
    </span>
  )
}

// ─── RADAR / PENTAGON CHART ───────────────────────────────────
function RadarChart({ scores }) {
  const cx = 120, cy = 120, r = 90
  const axes = scores.map((s, i) => {
    const angle = (i / scores.length) * 2 * Math.PI - Math.PI / 2
    return { ...s, angle, x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  })
  // Grid rings
  const rings = [0.25, 0.5, 0.75, 1.0]
  const ringPts = (scale) => axes.map(a => {
    const x = cx + r * scale * Math.cos(a.angle)
    const y = cy + r * scale * Math.sin(a.angle)
    return `${x},${y}`
  }).join(' ')
  // Score polygon
  const scorePts = axes.map(a => {
    const scale = a.val / 100
    return `${cx + r * scale * Math.cos(a.angle)},${cy + r * scale * Math.sin(a.angle)}`
  }).join(' ')

  return (
    <svg width={240} height={240} style={{ display: 'block', margin: '0 auto' }}>
      {/* Grid rings */}
      {rings.map(s => (
        <polygon key={s} points={ringPts(s)} fill="none" stroke="#1a1a1a" strokeWidth="1" />
      ))}
      {/* Axis lines */}
      {axes.map((a, i) => (
        <line key={i} x1={cx} y1={cy} x2={a.x} y2={a.y} stroke="#222" strokeWidth="1" />
      ))}
      {/* Score fill */}
      <polygon points={scorePts} fill="#00ff8822" stroke="#00ff88" strokeWidth="1.5" />
      {/* Score dots */}
      {axes.map((a, i) => {
        const scale = a.val / 100
        const px = cx + r * scale * Math.cos(a.angle)
        const py = cy + r * scale * Math.sin(a.angle)
        return <circle key={i} cx={px} cy={py} r={3} fill={a.color} />
      })}
      {/* Labels */}
      {axes.map((a, i) => {
        const lx = cx + (r + 18) * Math.cos(a.angle)
        const ly = cy + (r + 18) * Math.sin(a.angle)
        return (
          <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle"
            style={{ fontSize: 8, fill: a.color, fontFamily: "'Share Tech Mono', monospace", letterSpacing: '0.08em' }}>
            {a.label}
          </text>
        )
      })}
      {/* Center dot */}
      <circle cx={cx} cy={cy} r={2} fill="#333" />
    </svg>
  )
}

// ─── LONGITUDINAL METRICS PANEL ───────────────────────────────
function LongitudinalMetrics({ store }) {
  const { xp, streak, arenaCoins, arenaWins, mountainCoins, earnedBadges, questProgress, completedQuests } = store

  // Derive metrics from game history
  const totalQuestions = Object.values(questProgress).reduce((a, v) => a + v, 0)
  const scamBadges = ['FRAUD_SHIELD', 'COMBO_KING'].filter(b => earnedBadges.includes(b))
  const scamAccuracy = earnedBadges.includes('FRAUD_SHIELD') ? 85 : earnedBadges.includes('FIRST_BLOOD') ? 60 : 40
  const savingsScore = earnedBadges.includes('BASE_CAMPER') ? 90 : earnedBadges.includes('BUDGET_CADET') ? 70 : 45
  const debtScore    = earnedBadges.includes('DEBT_CLIMBER') ? 88 : earnedBadges.includes('DEBT_DODGER') ? 72 : 50
  const investScore  = earnedBadges.includes('FIRST_INVESTOR') ? 85 : earnedBadges.includes('RISK_PILOT') ? 78 : 40
  const cryptoScore  = earnedBadges.includes('CRYPTO_AWARE') ? 80 : earnedBadges.includes('COMPOUND_MASTER') ? 65 : 30

  // Simulated trend data (grows with XP)
  const xpFactor = Math.min(xp / 2000, 1)
  const genTrend = (base, noise) => Array.from({ length: 8 }, (_, i) => base + i * noise + Math.sin(i) * 3)

  const metrics = [
    { label: 'SAVINGS RATE SCORE',    value: `${savingsScore}%`,  sub: 'Based on budget decisions',    color: '#00ff88', trend: +8,  icon: '💰', sparkData: genTrend(savingsScore - 20, 3) },
    { label: 'DEBT MANAGEMENT',       value: `${debtScore}%`,     sub: 'Debt decisions accuracy',      color: '#4a9aff', trend: +5,  icon: '⚔️', sparkData: genTrend(debtScore - 15, 2.5) },
    { label: 'SCAM DETECTION',        value: `${scamAccuracy}%`,  sub: 'Fraud scenario accuracy',      color: '#ff6633', trend: +12, icon: '🔒', sparkData: genTrend(scamAccuracy - 25, 4) },
    { label: 'CRYPTO AWARENESS',      value: `${cryptoScore}%`,   sub: 'Risk assessment score',        color: '#ffaa00', trend: +6,  icon: '₿',  sparkData: genTrend(cryptoScore - 10, 2) },
    { label: 'INVEST IQ',             value: `${investScore}%`,   sub: 'Investment decision quality',  color: '#aa88ff', trend: +9,  icon: '📈', sparkData: genTrend(investScore - 20, 3.5) },
    { label: 'TOTAL XP EARNED',       value: xp.toLocaleString(), sub: `Level ${Math.floor(xp/500)+1}`, color: '#f5c518', trend: null, icon: '⚡', sparkData: genTrend(xp * 0.1, xp * 0.02) },
  ]

  return (
    <div style={{ marginBottom: 32 }}>
      <SectionHeader icon="📊" title="YOUR FINANCIAL INTELLIGENCE REPORT" sub="LONGITUDINAL PERFORMANCE TRACKING — UPDATES WITH EVERY MISSION" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
        {metrics.map(m => <MetricCard key={m.label} {...m} />)}
      </div>

      {/* Skill radar + bars side by side */}
      <div style={{ marginTop: 16, background: '#0a0a0a', border: '1px solid #1a1a1a', padding: '16px', display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '0 0 240px', minWidth: 240 }}>
          <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.12em', marginBottom: 8, textAlign: 'center' }}>SKILL RADAR</div>
          <RadarChart scores={[
            { label: 'SAVINGS',  val: savingsScore, color: '#00ff88' },
            { label: 'DEBT',     val: debtScore,    color: '#4a9aff' },
            { label: 'SCAM IQ', val: scamAccuracy, color: '#ff6633' },
            { label: 'CRYPTO',   val: cryptoScore,  color: '#ffaa00' },
            { label: 'INVEST',   val: investScore,  color: '#aa88ff' },
          ]} />
        </div>
        <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.12em', marginBottom: 4 }}>SKILL PROFILE</div>
          {[
            { label: 'SAVINGS',  val: savingsScore, color: '#00ff88' },
            { label: 'DEBT',     val: debtScore,    color: '#4a9aff' },
            { label: 'SCAM IQ', val: scamAccuracy, color: '#ff6633' },
            { label: 'CRYPTO',   val: cryptoScore,  color: '#ffaa00' },
            { label: 'INVEST',   val: investScore,  color: '#aa88ff' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 60, fontSize: 8, color: '#555', letterSpacing: '0.1em', flexShrink: 0 }}>{s.label}</div>
              <div style={{ flex: 1, background: '#111', height: 6, border: '1px solid #1a1a1a' }}>
                <div style={{ width: `${s.val}%`, height: '100%', background: s.color, boxShadow: `0 0 6px ${s.color}44`, transition: 'width 1s ease' }} />
              </div>
              <div style={{ width: 32, fontSize: 9, color: s.color, textAlign: 'right' }}>{s.val}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── MARKET INTEL PANELS ──────────────────────────────────────
function MarketIntel() {
  const [activeTab, setActiveTab] = useState('fd')
  const tabs = [
    { id: 'fd',     label: '🏦 BANK FDs'    },
    { id: 'mf',     label: '📈 MUTUAL FUNDS' },
    { id: 'crypto', label: '₿ CRYPTO'        },
    { id: 'govt',   label: '🏛 GOVT SCHEMES' },
  ]

  return (
    <div style={{ marginBottom: 32 }}>
      <SectionHeader icon="📡" title="LIVE MARKET INTEL" sub={`RBI REPO RATE: ${MARKET_DATA.rbi.repoRate}% · LAST UPDATED: ${MARKET_DATA.rbi.lastUpdated} · SIMULATED DATA FOR EDUCATION`} />

      {/* RBI strip */}
      <div style={{ background: '#080808', border: '1px solid #1a1a1a', borderLeft: '3px solid #f5c518', padding: '10px 14px', marginBottom: 12, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'REPO RATE',    val: `${MARKET_DATA.rbi.repoRate}%` },
          { label: 'REV REPO',     val: `${MARKET_DATA.rbi.reverseRepo}%` },
          { label: 'CRR',          val: `${MARKET_DATA.rbi.crrRate}%` },
          { label: 'SLF RATE',     val: `${MARKET_DATA.rbi.slfRate}%` },
        ].map(r => (
          <div key={r.label}>
            <div style={{ fontSize: 8, color: '#444', letterSpacing: '0.1em' }}>{r.label}</div>
            <div style={{ color: '#f5c518', fontSize: 14, letterSpacing: '0.05em' }}>{r.val}</div>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', fontSize: 9, color: '#333', alignSelf: 'center' }}>{MARKET_DATA.rbi.note}</div>
      </div>

      {/* Tab switcher */}
      <div style={{ display: 'flex', borderBottom: '1px solid #111', marginBottom: 12 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{ background: 'none', border: 'none', borderBottom: `2px solid ${activeTab === t.id ? '#f5c518' : 'transparent'}`, color: activeTab === t.id ? '#f5c518' : '#444', fontFamily: "'Share Tech Mono',monospace", fontSize: 10, padding: '8px 14px', cursor: 'pointer', letterSpacing: '0.08em', transition: 'all 0.15s' }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* FD Table */}
      {activeTab === 'fd' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 0, marginBottom: 4 }}>
            {['BANK', 'RATE', 'TENURE', 'TYPE', 'STATUS'].map(h => (
              <div key={h} style={{ fontSize: 8, color: '#333', letterSpacing: '0.12em', padding: '4px 8px' }}>{h}</div>
            ))}
          </div>
          {MARKET_DATA.bankFDs.map((fd, i) => (
            <div key={fd.bank} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', background: i % 2 === 0 ? '#080808' : '#060606', border: '1px solid #0d0d0d', padding: '8px', alignItems: 'center', animation: 'slide-up 0.2s ease-out', animationDelay: `${i * 30}ms` }}>
              <div style={{ color: '#e8e8e8', fontSize: 11 }}>{fd.bank}</div>
              <div style={{ color: '#f5c518', fontSize: 13, fontWeight: 'bold' }}>{fd.rate}%</div>
              <div style={{ color: '#666', fontSize: 10 }}>{fd.tenure}</div>
              <div style={{ fontSize: 9 }}>
                <span style={{ color: fd.type === 'PSU' ? '#4a9aff' : fd.type === 'SFB' ? '#ff6633' : '#888', border: `1px solid ${fd.type === 'PSU' ? '#4a9aff33' : fd.type === 'SFB' ? '#ff663333' : '#222'}`, padding: '1px 5px' }}>{fd.type}</span>
              </div>
              <div style={{ fontSize: 9, color: fd.trending ? '#00ff88' : '#333' }}>
                {fd.trending ? '🔥 TRENDING' : '—'}
              </div>
            </div>
          ))}
          <div style={{ marginTop: 8, fontSize: 9, color: '#333', padding: '6px 8px', borderTop: '1px solid #0d0d0d' }}>
            ⚠ FDs above 7.5% are typically from smaller banks/SFBs — higher return = higher risk. DICGC insures up to ₹5L.
          </div>
        </div>
      )}

      {/* Mutual Funds */}
      {activeTab === 'mf' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr 1fr 1fr 1fr', gap: 0, marginBottom: 4 }}>
            {['FUND', 'CATEGORY', '1Y RETURN', '3Y RETURN', 'RISK'].map(h => (
              <div key={h} style={{ fontSize: 8, color: '#333', letterSpacing: '0.12em', padding: '4px 8px' }}>{h}</div>
            ))}
          </div>
          {MARKET_DATA.mutualFunds.map((mf, i) => (
            <div key={mf.name} style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr 1fr 1fr 1fr', background: i % 2 === 0 ? '#080808' : '#060606', border: '1px solid #0d0d0d', padding: '8px', alignItems: 'center' }}>
              <div>
                <div style={{ color: '#e8e8e8', fontSize: 11 }}>{mf.name}</div>
                {mf.trending && <div style={{ fontSize: 8, color: '#f5c518', marginTop: 1 }}>🔥 TRENDING</div>}
              </div>
              <div style={{ fontSize: 9, color: mf.category === 'EQUITY' ? '#f5c518' : mf.category === 'GOLD' ? '#ffaa00' : '#4a9aff' }}>{mf.category}</div>
              <div style={{ color: '#00ff88', fontSize: 12 }}>{mf.returns1y}%</div>
              <div style={{ color: '#888', fontSize: 11 }}>{mf.returns3y}%</div>
              <RiskPill risk={mf.risk} />
            </div>
          ))}
          <div style={{ marginTop: 8, fontSize: 9, color: '#333', padding: '6px 8px', borderTop: '1px solid #0d0d0d' }}>
            ⚠ Past returns ≠ future returns. Equity funds are subject to market risk. SIP reduces timing risk.
          </div>
        </div>
      )}

      {/* Crypto */}
      {activeTab === 'crypto' && (
        <div>
          <div style={{ background: '#0d0800', border: '1px solid #ff663333', padding: '8px 12px', marginBottom: 10, fontSize: 9, color: '#ff6633' }}>
            ⚠ CRYPTO WARNING: Highly volatile, unregulated in India. SEBI advises max 5% portfolio allocation. Never invest borrowed money.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr 1fr 1fr', gap: 0, marginBottom: 4 }}>
            {['ASSET', 'PRICE (₹)', 'CHANGE', 'RISK', 'TREND'].map(h => (
              <div key={h} style={{ fontSize: 8, color: '#333', letterSpacing: '0.12em', padding: '4px 8px' }}>{h}</div>
            ))}
          </div>
          {MARKET_DATA.crypto.map((c, i) => (
            <div key={c.sym} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr 1fr 1fr', background: i % 2 === 0 ? '#080808' : '#060606', border: '1px solid #0d0d0d', padding: '8px', alignItems: 'center' }}>
              <div>
                <div style={{ color: '#e8e8e8', fontSize: 11 }}>{c.sym}</div>
                <div style={{ color: '#444', fontSize: 8 }}>{c.name}</div>
              </div>
              <div style={{ color: '#f5c518', fontSize: 11 }}>₹{c.price.toLocaleString('en-IN')}</div>
              <div style={{ color: c.change >= 0 ? '#00ff88' : '#ff3333', fontSize: 11 }}>
                {c.change >= 0 ? '▲' : '▼'} {Math.abs(c.change)}%
              </div>
              <RiskPill risk={c.risk} />
              <div style={{ fontSize: 14, color: c.trend === '↑' ? '#00ff88' : c.trend === '↓' ? '#ff3333' : '#888' }}>{c.trend}</div>
            </div>
          ))}
        </div>
      )}

      {/* Govt Schemes */}
      {activeTab === 'govt' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr 1fr 1fr', gap: 0, marginBottom: 4 }}>
            {['SCHEME', 'RETURN', 'TENURE', '80C', 'SAFETY'].map(h => (
              <div key={h} style={{ fontSize: 8, color: '#333', letterSpacing: '0.12em', padding: '4px 8px' }}>{h}</div>
            ))}
          </div>
          {MARKET_DATA.govtSchemes.map((s, i) => (
            <div key={s.name} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr 1fr 1fr', background: i % 2 === 0 ? '#080808' : '#060606', border: '1px solid #0d0d0d', padding: '8px', alignItems: 'center' }}>
              <div style={{ color: '#f5c518', fontSize: 12, letterSpacing: '0.08em' }}>{s.name}</div>
              <div style={{ color: '#00ff88', fontSize: 11 }}>{typeof s.rate === 'number' ? `${s.rate}% p.a.` : s.rate}</div>
              <div style={{ color: '#666', fontSize: 10 }}>{s.tenure}</div>
              <div style={{ color: '#4a9aff', fontSize: 9 }}>{s.taxBenefit}</div>
              <div style={{ fontSize: 9, color: '#00ff88' }}>🏛 GOVT</div>
            </div>
          ))}
          <div style={{ marginTop: 8, fontSize: 9, color: '#333', padding: '6px 8px', borderTop: '1px solid #0d0d0d' }}>
            ✓ Government schemes are sovereign-guaranteed. PPF + ELSS = best tax-saving combo for most investors.
          </div>
        </div>
      )}
    </div>
  )
}

// ─── TIPS GLOSSARY ────────────────────────────────────────────
function TipsGlossary() {
  const [active, setActive] = useState(null)
  const tips = Object.entries(CONCEPT_TIPS)

  return (
    <div style={{ marginBottom: 32 }}>
      <SectionHeader icon="🎮" title="POWER-UP GLOSSARY" sub="CLICK ANY CONCEPT TO EXPAND — MARIO-STYLE FINANCIAL INTEL" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
        {tips.map(([key, tip]) => (
          <div key={key}
            onClick={() => setActive(active === key ? null : key)}
            style={{
              background: active === key ? `${tip.color}0d` : '#080808',
              border: `1px solid ${active === key ? tip.color : '#1a1a1a'}`,
              padding: '12px 14px',
              cursor: 'pointer',
              transition: 'all 0.15s',
              boxShadow: active === key ? `0 0 16px ${tip.color}22` : 'none',
            }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: active === key ? 10 : 0 }}>
              <span style={{ fontSize: 18 }}>{tip.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ color: active === key ? tip.color : '#888', fontSize: 10, letterSpacing: '0.12em' }}>{tip.title}</div>
                <div style={{ color: '#333', fontSize: 8, letterSpacing: '0.1em' }}>{tip.world}</div>
              </div>
              <span style={{ color: '#333', fontSize: 10 }}>{active === key ? '▲' : '▼'}</span>
            </div>
            {active === key && (
              <div style={{ animation: 'slide-up 0.2s ease-out' }}>
                <div style={{ color: '#aaa', fontSize: 11, lineHeight: 1.7, marginBottom: 8 }}>{tip.tip}</div>
                <div style={{ background: `${tip.color}0d`, border: `1px solid ${tip.color}33`, padding: '6px 10px', fontSize: 9, color: tip.color, letterSpacing: '0.08em', marginBottom: 6 }}>
                  ⚡ POWER-UP: {tip.powerUp}
                </div>
                <div style={{ fontSize: 9, color: '#555', lineHeight: 1.5 }}>📊 {tip.fact}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── DOWNLOAD REPORT CARD ─────────────────────────────────────
function DownloadReportCard({ store }) {
  const { xp, streak, earnedBadges, questProgress, completedQuests, playerProfile } = store
  const savingsScore = earnedBadges.includes('BASE_CAMPER') ? 90 : earnedBadges.includes('BUDGET_CADET') ? 70 : 45
  const debtScore    = earnedBadges.includes('DEBT_CLIMBER') ? 88 : earnedBadges.includes('DEBT_DODGER') ? 72 : 50
  const scamAccuracy = earnedBadges.includes('FRAUD_SHIELD') ? 85 : earnedBadges.includes('FIRST_BLOOD') ? 60 : 40
  const cryptoScore  = earnedBadges.includes('CRYPTO_AWARE') ? 80 : earnedBadges.includes('COMPOUND_MASTER') ? 65 : 30
  const investScore  = earnedBadges.includes('FIRST_INVESTOR') ? 85 : earnedBadges.includes('RISK_PILOT') ? 78 : 40
  const level = Math.floor(xp / 500) + 1

  function download() {
    const date = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    const badgeList = earnedBadges.length > 0 ? earnedBadges.join(', ') : 'None yet'
    const completedList = completedQuests.length > 0 ? completedQuests.join(', ') : 'None yet'
    const lines = [
      '============================================================',
      '   THE YOUNG ADULT -- AI FINANCE SIMULATOR',
      '   FINANCIAL LITERACY REPORT CARD',
      '   Powered by NCFE Innovate4FinLit | Bharat 2026',
      '============================================================',
      '',
      `Agent     : ${playerProfile?.name || 'Agent'}`,
      `Track     : ${(playerProfile?.track || 'young').toUpperCase()}`,
      `Date      : ${date}`,
      `Level     : ${level}`,
      `Total XP  : ${xp}`,
      `Streak    : ${streak} days`,
      '',
      '------------------------------------------------------------',
      '  SKILL SCORES',
      '------------------------------------------------------------',
      `  Savings Rate    : ${savingsScore}%`,
      `  Debt Management : ${debtScore}%`,
      `  Scam Detection  : ${scamAccuracy}%`,
      `  Crypto Awareness: ${cryptoScore}%`,
      `  Invest IQ       : ${investScore}%`,
      `  Overall         : ${Math.round((savingsScore+debtScore+scamAccuracy+cryptoScore+investScore)/5)}%`,
      '',
      '------------------------------------------------------------',
      '  BADGES EARNED',
      '------------------------------------------------------------',
      `  ${badgeList}`,
      '',
      '------------------------------------------------------------',
      '  QUESTS COMPLETED',
      '------------------------------------------------------------',
      `  ${completedList}`,
      '',
      '------------------------------------------------------------',
      '  DISCLAIMER',
      '------------------------------------------------------------',
      '  This report is for educational purposes only.',
      '  Not financial advice. Consult a SEBI-registered advisor.',
      '  cybercrime.gov.in | sebi.gov.in | rbi.org.in',
      '============================================================',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `TYA-Report-${playerProfile?.name || 'Agent'}-${date.replace(/ /g, '-')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button onClick={download} style={{
      background: 'transparent', border: '1px solid #f5c51866', color: '#f5c518',
      fontFamily: "'Share Tech Mono', monospace", fontSize: 9,
      padding: '5px 14px', cursor: 'pointer', letterSpacing: '0.1em',
      transition: 'all 0.15s', display: 'inline-flex', alignItems: 'center', gap: 6,
    }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f5c51811'; e.currentTarget.style.borderColor = '#f5c518' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#f5c51866' }}
    >
      <span>&#8595;</span> DOWNLOAD REPORT CARD
    </button>
  )
}

// ─── MAIN EXPORT ──────────────────────────────────────────────
export default function FinanceDashboard({ lang = 'en', isOnline = true }) {
  const store = useGameStore()
  const { playerProfile, setProfile, resetLifeState, lifeSavings, debtBalance } = store
  const [cacheSource, setCacheSource] = useState(null)
  const [newGameConfirm, setNewGameConfirm] = useState(false)

  useEffect(() => {
    // Check if offline bundle was served from cache
    fetch('/offline-bundle.json', { cache: 'only-if-cached', mode: 'same-origin' })
      .then(res => { if (res.headers.get('X-TYA-Source') === 'cache') setCacheSource('cache') })
      .catch(() => {})
  }, [])

  function handleReset() {
    if (window.confirm('Reset your profile? This lets you re-do onboarding and pick a different track.')) {
      setProfile(null)
    }
  }

  function handleNewGame() {
    if (newGameConfirm) {
      resetLifeState()
      setNewGameConfirm(false)
    } else {
      setNewGameConfirm(true)
      setTimeout(() => setNewGameConfirm(false), 4000)
    }
  }

  return (
    <div style={{
      fontFamily: "'Share Tech Mono', monospace",
      background: '#030303',
      minHeight: '100vh',
      padding: '20px',
      maxWidth: 960,
      margin: '0 auto',
    }}>
      {/* Header */}
      <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid #111' }}>
        <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.3em', marginBottom: 6 }}>BHARAT FINANCIAL INTELLIGENCE UNIT</div>
        <div style={{ fontSize: 20, color: '#e8e8e8', letterSpacing: '0.15em' }}>📊 INTEL DASHBOARD</div>
        <div style={{ fontSize: 9, color: '#333', letterSpacing: '0.12em', marginTop: 4 }}>
          SEASON 02 · LIVE MARKET DATA · LONGITUDINAL TRACKING
        </div>
        {/* Track badge + reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
          {playerProfile?.track && (
            <span style={{ fontSize: 9, color: '#f5c518', border: '1px solid #f5c51833', padding: '3px 10px', letterSpacing: '0.1em' }}>
              TRACK: {playerProfile.track.toUpperCase()}
              {playerProfile.focusAreas?.length > 0 && ` · ${playerProfile.focusAreas.join(' · ')}`}
            </span>
          )}
          <button onClick={handleReset} style={{
            background: 'transparent', border: '1px solid #2a2a2a', color: '#444',
            fontFamily: "'Share Tech Mono', monospace", fontSize: 9,
            padding: '3px 12px', cursor: 'pointer', letterSpacing: '0.1em',
            transition: 'all 0.15s',
          }}
            onMouseEnter={e => { e.target.style.borderColor = '#ff3333'; e.target.style.color = '#ff3333' }}
            onMouseLeave={e => { e.target.style.borderColor = '#2a2a2a'; e.target.style.color = '#444' }}
          >
            ↺ RESET PROFILE
          </button>
          <DownloadReportCard store={store} />
        </div>
      </div>

      <LongitudinalMetrics store={store} />
      <MarketIntel />
      <TipsGlossary />

      {/* ── FEATURE AVAILABILITY MATRIX ── */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid #111' }}>
          <span style={{ fontSize: 16 }}>📡</span>
          <div>
            <div style={{ color: '#e8e8e8', fontSize: 12, letterSpacing: '0.12em' }}>OFFLINE AVAILABILITY</div>
            <div style={{ color: '#444', fontSize: 9, letterSpacing: '0.1em', marginTop: 2 }}>WHICH FEATURES WORK WITHOUT INTERNET</div>
          </div>
        </div>
        <div className="feature-matrix">
          {[
            { mode: 'TERMINAL', icon: '✈', offline: true, note: 'All quests and scenarios' },
            { mode: 'MONEY MOUNTAIN', icon: '⛰', offline: true, note: 'All levels and weather events' },
            { mode: 'ARENA', icon: '⚡', offline: true, note: 'All questions and warriors' },
            { mode: 'INTEL', icon: '📊', offline: true, note: 'Dashboard and glossary' },
            { mode: 'VOICE (SARVAM)', icon: '🔊', offline: false, note: 'Requires internet — device TTS used offline' },
            { mode: 'PROGRESS SYNC', icon: '🔄', offline: false, note: 'Queued locally, synced on reconnect' },
          ].map(f => (
            <div key={f.mode} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderBottom: '1px solid #0d0d0d', fontSize: 11 }}>
              <span style={{ fontSize: 14, width: 20 }}>{f.icon}</span>
              <span style={{ color: '#ccc', flex: 1, letterSpacing: '0.06em' }}>{f.mode}</span>
              <span style={{ fontSize: 9, padding: '2px 8px', border: '1px solid', letterSpacing: '0.1em',
                borderColor: f.offline ? '#00ff8844' : '#ff333344',
                color: f.offline ? '#00ff88' : '#ff5555',
                background: f.offline ? '#00ff8808' : '#ff333308',
              }}>
                {f.offline ? 'OFFLINE OK' : 'REQUIRES NETWORK'}
              </span>
            </div>
          ))}
        </div>
        {!isOnline && (
          <div style={{ marginTop: 10, padding: '8px 14px', background: '#0a0a0a', border: '1px solid #ffaa0033', color: '#ffaa00', fontSize: 10, letterSpacing: '0.1em' }}>
            🔇 Voice unavailable offline — using device TTS
          </div>
        )}
        {cacheSource === 'cache' && (
          <div style={{ marginTop: 8, padding: '6px 14px', background: '#0a0a0a', border: '1px solid #00ff8822', color: '#00ff88', fontSize: 9, letterSpacing: '0.1em' }}>
            ✓ Loaded from offline cache — X-TYA-Source: cache
          </div>
        )}
      </div>

      {/* ── LIFE STATE + NEW GAME ── */}
      <div style={{ marginBottom: 32, padding: '16px', background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
        <div style={{ fontSize: 9, color: '#555', letterSpacing: '0.15em', marginBottom: 12 }}>PERSISTENT FINANCIAL STATE</div>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 9, color: '#666', letterSpacing: '0.1em', marginBottom: 4 }}>LIFE SAVINGS</div>
            <div style={{ color: '#00ff88', fontSize: 18 }}>₹{(lifeSavings || 0).toLocaleString('en-IN')}</div>
          </div>
          <div>
            <div style={{ fontSize: 9, color: '#666', letterSpacing: '0.1em', marginBottom: 4 }}>DEBT BALANCE</div>
            <div style={{ color: debtBalance > 0 ? '#ff3333' : '#555', fontSize: 18 }}>₹{(debtBalance || 0).toLocaleString('en-IN')}</div>
          </div>
        </div>
        <button onClick={handleNewGame} style={{
          background: newGameConfirm ? '#1a0000' : 'transparent',
          border: '1px solid ' + (newGameConfirm ? '#ff3333' : '#2a2a2a'),
          color: newGameConfirm ? '#ff3333' : '#666',
          fontFamily: "'Share Tech Mono', monospace", fontSize: 10,
          padding: '8px 16px', cursor: 'pointer', letterSpacing: '0.1em',
          transition: 'all 0.15s',
        }}>
          {newGameConfirm ? '⚠ CONFIRM — RESET LIFE STATE?' : '↺ NEW GAME — RESET SAVINGS & DEBT'}
        </button>
      </div>

      {/* Footer disclaimer */}
      <div style={{ borderTop: '1px solid #0d0d0d', paddingTop: 12, fontSize: 9, color: '#222', lineHeight: 1.8 }}>
        ⚠ DISCLAIMER: Market data shown is simulated for educational purposes only. Not financial advice.
        Always consult a SEBI-registered advisor before investing. Past returns do not guarantee future performance.
      </div>
    </div>
  )
}
