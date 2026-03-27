import { useState, useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { CONCEPT_TIPS } from './FinanceDashboard.jsx'
import { speak } from '../sarvam.js'
import { TRACK_SCENARIOS } from '../i18n.js'

// ─── WARRIOR OPERATORS ────────────────────────────────────────
const WARRIORS = [
  {
    id: 'arjun',
    name: 'ARJUN',
    title: 'THE STRATEGIST',
    avatar: '🧑‍💼',
    color: '#f5c518',
    glow: 'rgba(245,197,24,0.4)',
    trait: '+10% XP on INVEST questions',
    bonus: { concept: 'INVEST', mult: 1.1 },
    lore: 'Former analyst. Reads markets like a battlefield.',
  },
  {
    id: 'priya',
    name: 'PRIYA',
    title: 'THE GUARDIAN',
    avatar: '👩‍💻',
    color: '#00ff88',
    glow: 'rgba(0,255,136,0.4)',
    trait: '+1 Armor plate on start',
    bonus: { concept: 'SAVINGS', mult: 1.1 },
    lore: 'Cybersecurity expert. Detects scams before they strike.',
  },
  {
    id: 'vikram',
    name: 'VIKRAM',
    title: 'THE HUNTER',
    avatar: '🧔',
    color: '#ff6633',
    glow: 'rgba(255,102,51,0.4)',
    trait: '+15% XP on BOSS rounds',
    bonus: { concept: 'BOSS', mult: 1.15 },
    lore: 'Risk-taker turned risk-manager. Thrives under pressure.',
  },
  {
    id: 'meera',
    name: 'MEERA',
    title: 'THE SAGE',
    avatar: '👩‍🎓',
    color: '#aa88ff',
    glow: 'rgba(170,136,255,0.4)',
    trait: '+10% XP on COMPOUND & TAX',
    bonus: { concept: 'COMPOUND', mult: 1.1 },
    lore: 'PhD in behavioural finance. Turns knowledge into wealth.',
  },
]

// ─── WORLD DESTINATIONS — unlocked on victory ─────────────────
const DESTINATIONS = [
  { city: 'TOKYO',      flag: '🇯🇵', emoji: '🗼', desc: 'Nikkei markets mastered',    coins: 500  },
  { city: 'DUBAI',      flag: '🇦🇪', emoji: '🏙', desc: 'Tax-free wealth zone',        coins: 750  },
  { city: 'NEW YORK',   flag: '🇺🇸', emoji: '🗽', desc: 'Wall Street conquered',       coins: 1000 },
  { city: 'LONDON',     flag: '🇬🇧', emoji: '🎡', desc: 'FTSE 100 decoded',            coins: 800  },
  { city: 'SINGAPORE',  flag: '🇸🇬', emoji: '🦁', desc: 'Asia wealth hub unlocked',    coins: 900  },
  { city: 'PARIS',      flag: '🇫🇷', emoji: '🗼', desc: 'Luxury asset class cleared',  coins: 600  },
  { city: 'MUMBAI',     flag: '🇮🇳', emoji: '🌆', desc: 'Sensex champion — home base', coins: 1200 },
]

// ─── QUESTION DATABASE ────────────────────────────────────────
const ARENA_QUESTIONS = [
  { id:'a1', tier:1, concept:'BUDGET',    threat:'LOW',      boss:false, q:'You earn ₹30,000/month. The 50/30/20 rule says save how much?', opts:['₹3,000','₹6,000','₹9,000','₹15,000'], correct:1, explain:'50/30/20: 50% needs · 30% wants · 20% savings. 20% of ₹30k = ₹6,000/month.', xp:50, coins:5 },
  { id:'a2', tier:1, concept:'SAVINGS',   threat:'LOW',      boss:false, q:'Which account gives the best return for an emergency fund?', opts:['Current account','Crypto wallet','Liquid FD / high-yield savings','Stocks'], correct:2, explain:'Emergency funds need liquidity + stability. Liquid FD gives ~6–7% with instant access.', xp:50, coins:5 },
  { id:'a3', tier:1, concept:'DEBT',      threat:'MEDIUM',   boss:false, q:'Credit card charges 36% p.a. Your savings earn 6%. Net loss per ₹1 lakh?', opts:['₹6,000','₹30,000','₹36,000','₹42,000'], correct:1, explain:'36% cost − 6% earned = 30% net loss = ₹30,000/year. Pay it off first.', xp:60, coins:6 },
  { id:'a4', tier:1, concept:'UPI SCAM',  threat:'HIGH',     boss:false, q:'Someone sends ₹1 on UPI and asks you to "confirm" by entering your PIN. This is:', opts:['Normal UPI process','A refund request','A scam — PINs never needed to receive','A bank verification'], correct:2, explain:'You NEVER need a PIN to receive money on UPI. Classic collect-request scam.', xp:70, coins:7 },
  { id:'a5', tier:1, concept:'INVEST',    threat:'LOW',      boss:false, q:'What does SIP stand for?', opts:['Savings Interest Plan','Systematic Investment Plan','Stock Index Portfolio','Secure Income Plan'], correct:1, explain:'SIP = Systematic Investment Plan. Fixed amount monthly in mutual funds automatically.', xp:50, coins:5 },
  { id:'b1', tier:2, concept:'COMPOUND',  threat:'MEDIUM',   boss:false, q:'₹1 lakh at 12% p.a. for 6 years becomes approximately:', opts:['₹1.72 lakh','₹1.97 lakh','₹2.01 lakh','₹2.40 lakh'], correct:1, explain:'Rule of 72: money doubles every 6 years at 12%. Exact: ₹1.97L.', xp:80, coins:8 },
  { id:'b2', tier:2, concept:'CRYPTO RISK',threat:'HIGH',    boss:false, q:'Bitcoin dropped 60% in 3 months. Friend says "buy more, it will recover." The risk?', opts:['No risk — crypto always recovers','It could drop another 60% — no floor','Buy more is always smart','Crypto is government-backed'], correct:1, explain:'Crypto has no intrinsic floor. Can drop 90%+ and stay there. Never invest what you cannot lose.', xp:90, coins:9 },
  { id:'b3', tier:2, concept:'INSURANCE', threat:'MEDIUM',   boss:false, q:'Term insurance vs endowment plan — which gives more coverage per rupee?', opts:['Endowment — it saves too','Term — pure protection, much cheaper','Both equal','Endowment always better'], correct:1, explain:'Term gives 10–20x more coverage for same premium. Endowment mixes insurance + savings poorly.', xp:80, coins:8 },
  { id:'b4', tier:2, concept:'TAX',       threat:'LOW',      boss:false, q:'Section 80C lets you save tax on investments up to:', opts:['₹50,000','₹1,00,000','₹1,50,000','₹2,00,000'], correct:2, explain:'Section 80C: up to ₹1.5 lakh/year in ELSS, PPF, EPF, NSC reduces taxable income.', xp:80, coins:8 },
  { id:'b5', tier:2, concept:'DEBT',      threat:'MEDIUM',   boss:false, q:'Debt avalanche = pay off debts in which order?', opts:['Smallest balance first','Largest balance first','Highest interest rate first','Oldest debt first'], correct:2, explain:'Avalanche = highest interest first. Saves the most money mathematically.', xp:80, coins:8 },
  { id:'c1', tier:3, concept:'FIRE',      threat:'MEDIUM',   boss:false, q:'You spend ₹50,000/month. FIRE corpus needed (4% rule)?', opts:['₹75 lakh','₹1 crore','₹1.5 crore','₹2 crore'], correct:2, explain:'4% rule: annual spend ÷ 0.04 = corpus. ₹6L/year ÷ 0.04 = ₹1.5 crore.', xp:120, coins:12 },
  { id:'c2', tier:3, concept:'COMPOUND',  threat:'LOW',      boss:false, q:'Priya (age 25, ₹5k/month SIP) vs Rahul (age 35, ₹10k/month). Both earn 12% till 60. Who wins?', opts:['Rahul — invests more','Priya — started earlier','Equal','Depends on market'], correct:1, explain:'Priya: ~₹3.2 crore. Rahul: ~₹1.9 crore. 10 extra years of compounding beats double the investment.', xp:120, coins:12 },
  { id:'c3', tier:3, concept:'RISK',      threat:'HIGH',     boss:false, q:'NBFC offers 14% FD vs SBI at 7%. Key risk?', opts:['No risk — higher return is better','NBFC FDs not covered by RBI deposit insurance','NBFCs are illegal','SBI is always wrong'], correct:1, explain:'Bank FDs up to ₹5L insured by DICGC. NBFC FDs are NOT. Higher return = higher default risk.', xp:130, coins:13 },
  { id:'boss1', tier:2, concept:'SCAM',        threat:'CRITICAL', boss:true, q:'WhatsApp: "Congratulations! You won ₹5 lakh in KBC lottery. Pay ₹2,000 processing fee to claim." Action?', opts:['Pay ₹2,000 — small amount','Ask for more details','REPORT & BLOCK — advance fee fraud','Share with family to verify'], correct:2, explain:'Classic advance-fee fraud. You never entered KBC. ₹2,000 gone, then they ask for more. Report: cybercrime.gov.in', xp:200, coins:25 },
  { id:'boss2', tier:3, concept:'MARKET CRASH', threat:'CRITICAL', boss:true, q:'Market crashes 40%. Your ₹2L SIP is now ₹1.2L. You need ₹50k urgently. Best move?', opts:['Sell investments — cut losses','Personal loan at 18%','Use emergency fund; if none, take loan','Stop SIP immediately'], correct:2, explain:'Emergency fund first. Loan beats selling at 40% loss — markets recover, locked-in losses do not.', xp:200, coins:25 },
  { id:'boss3', tier:3, concept:'DEFI TRAP',   threat:'CRITICAL', boss:true, q:'Friend made ₹2L on DeFi platform promising 200% APY. Wants you to invest ₹1L. This is:', opts:['Legitimate DeFi — invest','Invest small to test','Almost certainly a rug pull — AVOID','Ask for documents'], correct:2, explain:'200% APY is mathematically unsustainable. DeFi rug pulls are #1 crypto scam. Your friend may be bait.', xp:200, coins:25 },
]

const TOTAL_HP   = 5
const TIMER_SECS = 15
const RANKS = [
  { min:2000, rank:'S', label:'LEGEND',   color:'#f5c518', glow:'rgba(245,197,24,0.4)' },
  { min:1200, rank:'A', label:'PRO',      color:'#00ff88', glow:'rgba(0,255,136,0.3)'  },
  { min:700,  rank:'B', label:'SKILLED',  color:'#4a9aff', glow:'rgba(74,154,255,0.3)' },
  { min:300,  rank:'C', label:'LEARNING', color:'#ffaa00', glow:'rgba(255,170,0,0.3)'  },
  { min:0,    rank:'D', label:'ROOKIE',   color:'#ff3333', glow:'rgba(255,51,51,0.3)'  },
]
const THREAT_COLORS = { LOW:'#00ff88', MEDIUM:'#ffaa00', HIGH:'#ff6633', CRITICAL:'#ff0044' }
const getRank = s => RANKS.find(r => s >= r.min) || RANKS[4]

// ─── SHARED UI ATOMS ──────────────────────────────────────────
function KillFeed({ items }) {
  return (
    <div style={{ position:'fixed', top:70, right:16, zIndex:2000, display:'flex', flexDirection:'column', gap:4, pointerEvents:'none' }}>
      {items.map((item,i) => (
        <div key={item.id} style={{ background:'rgba(0,0,0,0.88)', border:`1px solid ${item.color}`, padding:'5px 12px', fontSize:10, color:item.color, letterSpacing:'0.1em', fontFamily:"'Share Tech Mono',monospace", animation:'wz-killfeed 0.3s ease-out', opacity:1-i*0.25 }}>
          {item.icon} {item.text}
        </div>
      ))}
    </div>
  )
}

function ScreenFlash({ type }) {
  if (!type) return null
  const c = { good:'rgba(0,255,136,0.1)', boss:'rgba(245,197,24,0.18)', bad:'rgba(255,0,68,0.18)', critical:'rgba(255,0,68,0.3)' }
  return <div style={{ position:'fixed', inset:0, background:c[type]||c.bad, pointerEvents:'none', zIndex:3000, animation:'wz-flash 0.4s ease-out forwards' }} />
}

function ComboBurst({ combo, warrior }) {
  if (combo < 2) return null
  const labels = { 2:'DOUBLE KILL', 3:'TRIPLE KILL', 4:'QUAD KILL', 5:'KILLSTREAK!!' }
  const label = labels[Math.min(combo,5)] || `${combo}× KILLSTREAK`
  const color = combo >= 4 ? '#f5c518' : combo >= 3 ? '#ff6633' : '#00ff88'
  return (
    <div style={{ position:'fixed', top:'36%', left:'50%', transform:'translateX(-50%)', pointerEvents:'none', zIndex:2500, textAlign:'center' }}>
      <div style={{ fontSize:28, color:'#888', marginBottom:4 }}>{warrior?.avatar}</div>
      <div style={{ color, fontFamily:"'Share Tech Mono',monospace", fontSize:combo>=4?36:26, letterSpacing:'0.2em', textShadow:`0 0 30px ${color}, 0 0 60px ${color}`, animation:'wz-combo 0.7s ease-out forwards' }}>{label}</div>
      <div style={{ color:'#ffffff66', fontSize:10, letterSpacing:'0.15em', marginTop:4 }}>{combo}× MULTIPLIER ACTIVE</div>
    </div>
  )
}

function ArmorBar({ hp, maxHp }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:3 }}>
      <div style={{ fontSize:8, color:'#555', letterSpacing:'0.15em' }}>ARMOR</div>
      <div style={{ display:'flex', gap:3 }}>
        {Array.from({length:maxHp}).map((_,i) => (
          <div key={i} style={{ width:18, height:8, background:i<hp?(hp<=2?'#ff3333':hp<=3?'#ffaa00':'#00ff88'):'#1a1a1a', border:`1px solid ${i<hp?(hp<=2?'#ff3333':hp<=3?'#ffaa00':'#00ff88'):'#222'}`, transition:'background 0.3s, border-color 0.3s' }} />
        ))}
      </div>
    </div>
  )
}

function TacticalTimer({ seconds, total }) {
  const pct = seconds / total
  const r = 24, circ = 2 * Math.PI * r
  const color = seconds <= 5 ? '#ff0044' : seconds <= 8 ? '#ffaa00' : '#00ff88'
  const urgent = seconds <= 5
  return (
    <div style={{ position:'relative', width:60, height:60 }}>
      <svg width="60" height="60" style={{ transform:'rotate(-90deg)', position:'absolute', inset:0 }}>
        <circle cx="30" cy="30" r={r} fill="none" stroke="#111" strokeWidth="2" />
        <circle cx="30" cy="30" r={r} fill="none" stroke={color} strokeWidth="2"
          strokeDasharray={`${circ*pct} ${circ}`}
          style={{ transition:'stroke-dasharray 0.9s linear, stroke 0.3s', filter:urgent?`drop-shadow(0 0 4px ${color})`:'none' }} />
      </svg>
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontFamily:"'Share Tech Mono',monospace" }}>
        <div style={{ fontSize:18, color, lineHeight:1, animation:urgent?'blink 0.4s step-end infinite':'none', textShadow:urgent?`0 0 10px ${color}`:'none' }}>{seconds}</div>
        <div style={{ fontSize:7, color:'#333', letterSpacing:'0.1em' }}>SEC</div>
      </div>
    </div>
  )
}

// ─── MARIO POWER-UP TIP CARD ─────────────────────────────────
function PowerUpTip({ concept, onDone }) {
  const [progress, setProgress] = useState(100)
  const tip = CONCEPT_TIPS[concept] || CONCEPT_TIPS['BUDGET']

  useEffect(() => {
    // Animate progress bar down over 2.8s then dismiss
    const start = Date.now()
    const duration = 2800
    const raf = requestAnimationFrame(function tick() {
      const elapsed = Date.now() - start
      const pct = Math.max(0, 100 - (elapsed / duration) * 100)
      setProgress(pct)
      if (elapsed < duration) requestAnimationFrame(tick)
      else onDone()
    })
    return () => cancelAnimationFrame(raf)
  }, [concept])

  return (
    <div className="mario-tip-overlay">
      <div className="mario-tip-card" style={{ borderColor: tip.color, boxShadow: `0 0 40px ${tip.color}44, inset 0 0 20px ${tip.color}08` }}>
        {/* World label */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 8, color: tip.color, letterSpacing: '0.25em', border: `1px solid ${tip.color}44`, padding: '2px 8px' }}>{tip.world}</span>
          <span style={{ fontSize: 8, color: '#333', letterSpacing: '0.15em' }}>POWER-UP INCOMING</span>
        </div>

        {/* Icon + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <div className="mario-item-box" style={{ borderColor: tip.color, boxShadow: `0 0 16px ${tip.color}66` }}>
            <span style={{ fontSize: 28 }}>{tip.icon}</span>
          </div>
          <div>
            <div style={{ color: tip.color, fontSize: 14, letterSpacing: '0.15em', lineHeight: 1 }}>{tip.title}</div>
            <div style={{ color: '#555', fontSize: 9, letterSpacing: '0.12em', marginTop: 4 }}>⚡ {tip.powerUp}</div>
          </div>
        </div>

        {/* Tip text */}
        <div style={{ color: '#aaa', fontSize: 12, lineHeight: 1.75, marginBottom: 10, borderLeft: `2px solid ${tip.color}44`, paddingLeft: 10 }}>
          {tip.tip}
        </div>

        {/* Mechanic */}
        <div style={{ fontSize: 9, color: tip.color, letterSpacing: '0.1em', marginBottom: 12, opacity: 0.7 }}>
          🎮 {tip.mechanic}
        </div>

        {/* Progress bar */}
        <div style={{ background: '#111', height: 3, border: `1px solid ${tip.color}22` }}>
          <div style={{ height: '100%', background: tip.color, width: `${progress}%`, transition: 'width 0.05s linear', boxShadow: `0 0 6px ${tip.color}` }} />
        </div>
        <div style={{ fontSize: 8, color: '#333', letterSpacing: '0.1em', marginTop: 4, textAlign: 'right' }}>AUTO-DISMISS</div>
      </div>
    </div>
  )
}

// ─── WARRIOR SELECT LOBBY ─────────────────────────────────────
function Lobby({ onDeploy, bestScore, gamesPlayed, arenaCoins }) {
  const [selected, setSelected] = useState(WARRIORS[0])
  const [hovered, setHovered]   = useState(false)
  const rank = getRank(bestScore)

  return (
    <div className="wz-lobby">
      <div className="wz-grid-bg" />
      <div className="wz-lobby-inner" style={{ flexDirection:'column', gap:24, maxWidth:900 }}>

        {/* Title */}
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:9, color:'#555', letterSpacing:'0.3em', marginBottom:8 }}>OPERATION</div>
          <div style={{ fontSize:32, color:'#fff', letterSpacing:'0.15em', lineHeight:1, textShadow:'0 0 40px rgba(245,197,24,0.3)' }}>
            FINANCE WARZONE
          </div>
          <div style={{ fontSize:9, color:'#444', letterSpacing:'0.25em', marginTop:6 }}>
            BHARAT FINANCIAL INTELLIGENCE UNIT · SEASON 02
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display:'flex', justifyContent:'center', gap:32, flexWrap:'wrap' }}>
          {[
            { label:'BEST SCORE', val:bestScore.toLocaleString(), color:'#f5c518' },
            { label:'MISSIONS',   val:gamesPlayed,                color:'#00ff88' },
            { label:'COINS',      val:`🪙 ${arenaCoins}`,         color:'#ffaa00' },
            { label:'RANK',       val:rank.rank,                  color:rank.color },
          ].map(s => (
            <div key={s.label} style={{ textAlign:'center' }}>
              <div style={{ color:s.color, fontSize:20, letterSpacing:'0.05em', textShadow:`0 0 12px ${s.color}` }}>{s.val}</div>
              <div style={{ color:'#333', fontSize:8, letterSpacing:'0.15em', marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Warrior selector */}
        <div>
          <div style={{ fontSize:9, color:'#555', letterSpacing:'0.25em', marginBottom:12, textAlign:'center' }}>
            ▸ SELECT YOUR OPERATOR
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
            {WARRIORS.map(w => (
              <div key={w.id}
                onClick={() => setSelected(w)}
                style={{
                  background: selected.id===w.id ? `${w.color}10` : 'rgba(8,8,8,0.9)',
                  border: `1px solid ${selected.id===w.id ? w.color : '#1a1a1a'}`,
                  padding:'16px 12px', cursor:'pointer', textAlign:'center',
                  transition:'all 0.15s',
                  boxShadow: selected.id===w.id ? `0 0 20px ${w.glow}` : 'none',
                }}>
                {/* Avatar */}
                <div style={{ fontSize:40, marginBottom:8, filter:selected.id===w.id?'none':'grayscale(0.6)' }}>
                  {w.avatar}
                </div>
                {/* Scanline on selected */}
                {selected.id===w.id && (
                  <div style={{ position:'absolute', inset:0, background:'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(255,255,255,0.02) 3px,rgba(255,255,255,0.02) 4px)', pointerEvents:'none' }} />
                )}
                <div style={{ color:selected.id===w.id?w.color:'#888', fontSize:11, letterSpacing:'0.15em', marginBottom:2 }}>{w.name}</div>
                <div style={{ color:'#444', fontSize:8, letterSpacing:'0.1em', marginBottom:8 }}>{w.title}</div>
                <div style={{ color:selected.id===w.id?w.color+'aa':'#333', fontSize:8, lineHeight:1.5 }}>{w.trait}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected warrior detail + deploy */}
        <div style={{ display:'flex', gap:16, alignItems:'center', flexWrap:'wrap', justifyContent:'center' }}>
          <div style={{ background:'rgba(8,8,8,0.9)', border:`1px solid ${selected.color}33`, padding:'12px 20px', flex:1, minWidth:240, maxWidth:400 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
              <span style={{ fontSize:28 }}>{selected.avatar}</span>
              <div>
                <div style={{ color:selected.color, fontSize:13, letterSpacing:'0.15em' }}>{selected.name}</div>
                <div style={{ color:'#555', fontSize:9, letterSpacing:'0.1em' }}>{selected.title}</div>
              </div>
            </div>
            <div style={{ color:'#666', fontSize:11, lineHeight:1.6, borderLeft:`2px solid ${selected.color}44`, paddingLeft:10 }}>
              {selected.lore}
            </div>
            <div style={{ marginTop:10, padding:'6px 10px', background:`${selected.color}0d`, border:`1px solid ${selected.color}33`, fontSize:9, color:selected.color, letterSpacing:'0.1em' }}>
              ⚡ {selected.trait}
            </div>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:10, minWidth:200 }}>
            <div className="wz-intel-list" style={{ marginBottom:0 }}>
              {[
                { icon:'⚡', label:'BOSS ENCOUNTERS', val:'3 ACTIVE' },
                { icon:'🎯', label:'COMBO SYSTEM',    val:'UP TO 5×' },
                { icon:'⏱', label:'TIME PER CALL',   val:'15 SECONDS' },
                { icon:'🪙', label:'COIN REWARDS',    val:'PER CORRECT' },
              ].map(item => (
                <div key={item.label} className="wz-intel-row">
                  <span style={{ fontSize:12, width:18 }}>{item.icon}</span>
                  <span style={{ color:'#555', fontSize:9, letterSpacing:'0.08em', flex:1 }}>{item.label}</span>
                  <span style={{ color:'#e8e8e8', fontSize:9 }}>{item.val}</span>
                </div>
              ))}
            </div>
            <button className="wz-deploy-btn"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onClick={() => onDeploy(selected)}
              style={{ boxShadow:hovered?`0 0 30px ${selected.glow}`:'none', borderTop:`2px solid ${selected.color}` }}>
              <span style={{ marginRight:8 }}>▶</span>DEPLOY — {selected.name}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── COUNTDOWN ────────────────────────────────────────────────
function Countdown({ onDone, warrior }) {
  const [n, setN] = useState(3)
  useEffect(() => {
    if (n <= 0) { onDone(); return }
    const t = setTimeout(() => setN(c => c - 1), 900)
    return () => clearTimeout(t)
  }, [n])
  const msgs = ['LOADING FINANCIAL THREATS...', 'ARMING DECISION ENGINE...', `${warrior.name} DEPLOYED — GOOD LUCK`]
  return (
    <div className="wz-countdown">
      <div className="wz-grid-bg" />
      <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
        <div style={{ fontSize:48, marginBottom:16 }}>{warrior.avatar}</div>
        <div style={{ fontSize:9, color:warrior.color, letterSpacing:'0.3em', marginBottom:20 }}>
          {warrior.name} · {warrior.title}
        </div>
        <div key={n} style={{
          fontSize:n===0?56:96, color:n===0?'#00ff88':warrior.color,
          fontFamily:"'Share Tech Mono',monospace", letterSpacing:'0.1em',
          textShadow:`0 0 60px ${n===0?'rgba(0,255,136,0.6)':warrior.glow}`,
          animation:'wz-countdown-pop 0.5s ease-out',
        }}>{n===0?'DEPLOY!':n}</div>
        <div style={{ marginTop:20, fontSize:9, color:'#333', letterSpacing:'0.15em' }}>
          {msgs[3-n] || ''}
        </div>
      </div>
    </div>
  )
}

// ─── VICTORY — RICH MAN TRAVELS THE WORLD ─────────────────────
function VictoryScreen({ score, coins, warrior, hp, onRestart, onExit }) {
  const [step, setStep]       = useState(0)   // 0=intro, 1=travel, 2=summary
  const [destIdx, setDestIdx] = useState(0)
  const [coinAnim, setCoinAnim] = useState(false)
  const totalCoins = coins + DESTINATIONS.reduce((a,d) => a + d.coins, 0)

  useEffect(() => {
    const t = setTimeout(() => setStep(1), 1800)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (step !== 1) return
    if (destIdx < DESTINATIONS.length) {
      const t = setTimeout(() => { setDestIdx(i => i + 1); setCoinAnim(true); setTimeout(() => setCoinAnim(false), 600) }, 900)
      return () => clearTimeout(t)
    } else {
      const t = setTimeout(() => setStep(2), 800)
      return () => clearTimeout(t)
    }
  }, [step, destIdx])

  const rank = getRank(score)

  // ── INTRO ──
  if (step === 0) return (
    <div className="wz-victory">
      <div className="wz-grid-bg" />
      <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
        <div style={{ fontSize:9, color:'#555', letterSpacing:'0.3em', marginBottom:16 }}>MISSION COMPLETE</div>
        <div style={{ fontSize:72, animation:'wz-rank-drop 0.7s cubic-bezier(0.34,1.56,0.64,1)' }}>{warrior.avatar}</div>
        <div style={{ color:warrior.color, fontSize:22, letterSpacing:'0.2em', marginTop:12, textShadow:`0 0 30px ${warrior.glow}` }}>
          {warrior.name} WINS
        </div>
        <div style={{ color:'#555', fontSize:10, letterSpacing:'0.2em', marginTop:6 }}>
          FINANCIAL WARZONE CLEARED
        </div>
        <div style={{ marginTop:24, fontSize:9, color:'#333', letterSpacing:'0.15em', animation:'blink 1s step-end infinite' }}>
          PREPARING WORLD TOUR...
        </div>
      </div>
    </div>
  )

  // ── TRAVEL ──
  if (step === 1) return (
    <div className="wz-victory">
      <div className="wz-grid-bg" />
      <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:700, padding:'0 20px' }}>
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:9, color:'#f5c518', letterSpacing:'0.3em', marginBottom:8 }}>
            🌍 RICH MAN TRAVELS THE WORLD
          </div>
          <div style={{ fontSize:28, color:'#fff', letterSpacing:'0.1em' }}>
            {warrior.avatar} {warrior.name}'S WORLD TOUR
          </div>
          <div style={{ color:'#444', fontSize:9, letterSpacing:'0.15em', marginTop:4 }}>
            FINANCIAL FREEDOM UNLOCKED — EVERY CITY CONQUERED
          </div>
        </div>

        {/* Destination cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:10 }}>
          {DESTINATIONS.map((d, i) => {
            const unlocked = i < destIdx
            return (
              <div key={d.city} style={{
                background: unlocked ? 'rgba(10,10,10,0.95)' : 'rgba(5,5,5,0.5)',
                border: `1px solid ${unlocked ? '#f5c518' : '#111'}`,
                padding:'14px 12px',
                transition:'all 0.4s',
                animation: unlocked && i === destIdx-1 ? 'wz-dest-unlock 0.5s ease-out' : 'none',
                opacity: unlocked ? 1 : 0.2,
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                  <span style={{ fontSize:22 }}>{unlocked ? d.emoji : '🔒'}</span>
                  <span style={{ fontSize:16 }}>{d.flag}</span>
                </div>
                <div style={{ color: unlocked ? '#f5c518' : '#333', fontSize:11, letterSpacing:'0.12em', marginBottom:3 }}>
                  {d.city}
                </div>
                <div style={{ color:'#555', fontSize:8, lineHeight:1.4, marginBottom:6 }}>{d.desc}</div>
                <div style={{ color: unlocked ? '#ffaa00' : '#222', fontSize:10 }}>
                  🪙 +{d.coins}
                </div>
              </div>
            )
          })}
        </div>

        {/* Coin counter */}
        <div style={{ textAlign:'center', marginTop:20 }}>
          <div style={{ color:'#f5c518', fontSize:28, letterSpacing:'0.1em', textShadow:'0 0 20px rgba(245,197,24,0.5)', animation: coinAnim ? 'wz-coin-pop 0.4s ease-out' : 'none' }}>
            🪙 {DESTINATIONS.slice(0, destIdx).reduce((a,d) => a+d.coins, coins).toLocaleString()}
          </div>
          <div style={{ color:'#444', fontSize:9, letterSpacing:'0.15em', marginTop:4 }}>COINS EARNED</div>
        </div>
      </div>
    </div>
  )

  // ── SUMMARY ──
  return (
    <div className="wz-aar">
      <div className="wz-grid-bg" />
      <div className="wz-aar-inner">
        <div style={{ fontSize:9, color:'#555', letterSpacing:'0.3em', marginBottom:12 }}>AFTER ACTION REPORT</div>

        {/* Warrior + rank */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:20, marginBottom:20 }}>
          <div style={{ fontSize:56, animation:'wz-rank-drop 0.5s ease-out' }}>{warrior.avatar}</div>
          <div>
            <div style={{ fontSize:72, color:rank.color, lineHeight:1, textShadow:`0 0 40px ${rank.glow}`, animation:'wz-rank-drop 0.6s cubic-bezier(0.34,1.56,0.64,1)' }}>{rank.rank}</div>
            <div style={{ color:rank.color, fontSize:11, letterSpacing:'0.2em' }}>{rank.label}</div>
          </div>
        </div>

        <div style={{ color:'#f5c518', fontSize:11, letterSpacing:'0.2em', marginBottom:20 }}>
          🌍 WORLD TOUR COMPLETE — {DESTINATIONS.length} CITIES CONQUERED
        </div>

        {/* Stats */}
        <div className="wz-aar-stats" style={{ marginBottom:16 }}>
          {[
            { label:'SCORE',       val:score.toLocaleString(),  color:'#f5c518' },
            { label:'TOTAL COINS', val:`🪙 ${totalCoins.toLocaleString()}`, color:'#ffaa00' },
            { label:'ARMOR LEFT',  val:`${hp}/${TOTAL_HP}`,     color:'#00ff88' },
            { label:'WARRIOR',     val:warrior.name,            color:warrior.color },
          ].map(s => (
            <div key={s.label} className="wz-aar-stat">
              <div style={{ color:s.color, fontSize:20 }}>{s.val}</div>
              <div style={{ color:'#444', fontSize:8, letterSpacing:'0.15em', marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* World tour strip */}
        <div style={{ display:'flex', gap:6, justifyContent:'center', flexWrap:'wrap', marginBottom:20 }}>
          {DESTINATIONS.map(d => (
            <div key={d.city} style={{ textAlign:'center', padding:'6px 8px', background:'rgba(245,197,24,0.05)', border:'1px solid #f5c51833' }}>
              <div style={{ fontSize:16 }}>{d.flag}</div>
              <div style={{ fontSize:7, color:'#555', letterSpacing:'0.08em', marginTop:2 }}>{d.city}</div>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', gap:12, width:'100%', maxWidth:400 }}>
          <button className="wz-deploy-btn" onClick={onRestart} style={{ flex:1, fontSize:12 }}>▶ REDEPLOY</button>
          <button className="wz-exit-btn"   onClick={onExit}    style={{ flex:1 }}>← EXFIL</button>
        </div>
      </div>
    </div>
  )
}

// ─── DEFEAT SCREEN ────────────────────────────────────────────
function DefeatScreen({ score, combo, correct, total, warrior, onRestart, onExit }) {
  const rank = getRank(score)
  const accuracy = total > 0 ? Math.round((correct/total)*100) : 0
  return (
    <div className="wz-aar">
      <div className="wz-grid-bg" />
      <div className="wz-aar-inner">
        <div style={{ fontSize:9, color:'#ff3333', letterSpacing:'0.3em', marginBottom:12 }}>OPERATOR DOWN</div>
        <div style={{ fontSize:48, marginBottom:8, filter:'grayscale(0.5)' }}>{warrior.avatar}</div>
        <div style={{ fontSize:80, color:rank.color, lineHeight:1, textShadow:`0 0 40px ${rank.glow}`, animation:'wz-rank-drop 0.6s cubic-bezier(0.34,1.56,0.64,1)', marginBottom:4 }}>{rank.rank}</div>
        <div style={{ color:rank.color, fontSize:11, letterSpacing:'0.3em', marginBottom:24 }}>{rank.label}</div>
        <div className="wz-aar-stats" style={{ marginBottom:20 }}>
          {[
            { label:'SCORE',     val:score.toLocaleString(), color:'#f5c518' },
            { label:'ACCURACY',  val:`${accuracy}%`,         color:'#00ff88' },
            { label:'MAX COMBO', val:`${combo}×`,            color:'#ffaa00' },
            { label:'CORRECT',   val:`${correct}/${total}`,  color:'#4a9aff' },
          ].map(s => (
            <div key={s.label} className="wz-aar-stat">
              <div style={{ color:s.color, fontSize:22 }}>{s.val}</div>
              <div style={{ color:'#444', fontSize:8, letterSpacing:'0.15em', marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', gap:12, width:'100%', maxWidth:400 }}>
          <button className="wz-deploy-btn" onClick={onRestart} style={{ flex:1, fontSize:12 }}>▶ REDEPLOY</button>
          <button className="wz-exit-btn"   onClick={onExit}    style={{ flex:1 }}>← EXFIL</button>
        </div>
      </div>
    </div>
  )
}

import { playAmbientTone } from '../ambientAudio.js'

// ─── MAIN COMPONENT ───────────────────────────────────────────
export default function FinanceArena({ onExit, lang = 'en' }) {
  const { addXP, awardBadge, earnedBadges, addArenaCoins, recordArenaWin, arenaCoins, playerProfile, voiceAutoPlay } = useGameStore()

  const [phase,     setPhase]     = useState('lobby')
  const [warrior,   setWarrior]   = useState(WARRIORS[0])
  const [queue,     setQueue]     = useState([])
  const [qIndex,    setQIndex]    = useState(0)
  const [hp,        setHp]        = useState(TOTAL_HP)
  const [score,     setScore]     = useState(0)
  const [coins,     setCoins]     = useState(0)
  const [combo,     setCombo]     = useState(0)
  const [maxCombo,  setMaxCombo]  = useState(0)
  const [correct,   setCorrect]   = useState(0)
  const [timer,     setTimer]     = useState(TIMER_SECS)
  const [chosen,    setChosen]    = useState(null)
  const [flash,     setFlash]     = useState(null)
  const [showCombo, setShowCombo] = useState(false)
  const [shaking,   setShaking]   = useState(false)
  const [killFeed,  setKillFeed]  = useState([])
  const [showTip,   setShowTip]   = useState(false)
  const [bestScore, setBestScore] = useState(() => parseInt(localStorage.getItem('wz_best')||'0'))
  const [gamesPlayed, setGamesPlayed] = useState(() => parseInt(localStorage.getItem('wz_games')||'0'))
  const timerRef = useRef(null)
  const feedId   = useRef(0)
  const speakingRef = useRef(false)
  const [speakPlaying, setSpeakPlaying] = useState(false)

  function addFeed(text, color, icon) {
    const id = feedId.current++
    setKillFeed(f => [{ id, text, color, icon }, ...f].slice(0, 4))
    setTimeout(() => setKillFeed(f => f.filter(x => x.id !== id)), 3000)
  }

  function buildQueue() {
    // Inject 3 track-specific questions at the front if player has a track
    const trackId = playerProfile?.track
    const trackBonus = trackId && TRACK_SCENARIOS[trackId]
      ? TRACK_SCENARIOS[trackId].arenaBonus.map((q, i) => ({
          id: `track-${trackId}-${i}`,
          tier: 1,
          concept: 'BUDGET',
          threat: 'LOW',
          boss: false,
          q: q.q,
          opts: q.opts,
          correct: q.ans,
          explain: q.tip,
          xp: 60,
          coins: 8,
        }))
      : []

    const nonBoss = [...ARENA_QUESTIONS.filter(q => !q.boss)].sort(() => Math.random()-0.5)
    const bosses  = [...ARENA_QUESTIONS.filter(q => q.boss)].sort(() => Math.random()-0.5)
    const mixed = []; let bi = 0
    nonBoss.forEach((q,i) => {
      mixed.push(q)
      if ((i+1) % 5 === 0 && bi < bosses.length) mixed.push(bosses[bi++])
    })
    // Prepend track questions so judges see them immediately
    return [...trackBonus, ...mixed]
  }

  function startGame(w) {
    const selectedWarrior = w || warrior
    setWarrior(selectedWarrior)
    setQueue(buildQueue()); setQIndex(0)
    setHp(selectedWarrior.id === 'priya' ? TOTAL_HP + 1 : TOTAL_HP)
    setScore(0); setCoins(0); setCombo(0); setMaxCombo(0); setCorrect(0)
    setChosen(null); setFlash(null); setShaking(false); setKillFeed([])
    setTimer(TIMER_SECS)
    setPhase('countdown')
  }

  const currentQ = queue[qIndex]

  useEffect(() => {
    if (phase !== 'playing' || chosen !== null || !currentQ) return
    timerRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleTimeout(); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [phase, qIndex, chosen])

  // Auto-speak question when it loads
  useEffect(() => {
    if (phase !== 'playing' || !currentQ || !voiceAutoPlay) return
    speak(currentQ.q, 'en-IN')
  }, [phase, qIndex])

  function handleTimeout() {
    setChosen(-1); doWrong('⏱ TIME EXPIRED')
    setTimeout(advance, 2000)
  }

  function doWrong(reason = 'WRONG CALL') {
    const newHp = hp - 1
    setHp(newHp); setCombo(0)
    setFlash(newHp <= 1 ? 'critical' : 'bad')
    setShaking(true)
    addFeed(reason, '#ff3333', '💀')
    setTimeout(() => { setFlash(null); setShaking(false) }, 500)
    if (newHp <= 0) setTimeout(endGame, 2000)
  }

  function endGame() {
    const finalScore = score
    if (finalScore > bestScore) { setBestScore(finalScore); localStorage.setItem('wz_best', String(finalScore)) }
    const games = gamesPlayed + 1
    setGamesPlayed(games); localStorage.setItem('wz_games', String(games))
    addArenaCoins(coins)
    if (hp > 0) {
      recordArenaWin()
      awardBadge('WORLD_TRAVELER')
      if (hp >= TOTAL_HP) awardBadge('RICH_WARRIOR')
      setPhase('victory')
    } else {
      setPhase('gameover')
    }
  }

  function handleAnswer(idx) {
    if (chosen !== null || phase !== 'playing') return
    clearInterval(timerRef.current)
    setChosen(idx)
    if (idx === currentQ.correct) {
      const newCombo = combo + 1
      const isBonusConcept = warrior.bonus.concept === 'BOSS' ? currentQ.boss : currentQ.concept === warrior.bonus.concept
      const warriorMult = isBonusConcept ? warrior.bonus.mult : 1
      const mult = Math.min(newCombo, 5)
      const gained = Math.round(currentQ.xp * mult * warriorMult)
      const coinGained = Math.round(currentQ.coins * mult)
      setScore(s => s + gained); setCoins(c => c + coinGained)
      setCombo(newCombo); setMaxCombo(m => Math.max(m, newCombo)); setCorrect(c => c + 1)
      setFlash(currentQ.boss ? 'boss' : 'good')
      setTimeout(() => setFlash(null), 400)
      addFeed(`+${gained} XP · 🪙${coinGained} · ${currentQ.concept}`, currentQ.boss ? '#f5c518' : '#00ff88', currentQ.boss ? '⚡' : '✓')
      if (newCombo >= 2) { setShowCombo(true); setTimeout(() => setShowCombo(false), 900) }
      addXP(gained)
      if (newCombo >= 5 && !earnedBadges.includes('COMBO_KING')) { awardBadge('COMBO_KING'); addFeed('BADGE: COMBO KING', '#f5c518', '🏆') }
      playAmbientTone('correct')
      speak(currentQ.explain, 'en-IN')
    } else {
      playAmbientTone('wrong')
      speak(currentQ.explain, 'en-IN')
      doWrong('WRONG CALL')
    }
    if (hp > 0) setTimeout(advance, 2200)
  }

  function advance() {
    if (hp <= 0) return
    const next = qIndex + 1
    if (next >= queue.length) { endGame(); return }
    setQIndex(next); setChosen(null); setTimer(TIMER_SECS)
    setShowTip(true)  // show tip before next question
  }

  // ── PHASES ──
  if (phase === 'lobby')     return <Lobby onDeploy={startGame} bestScore={bestScore} gamesPlayed={gamesPlayed} arenaCoins={arenaCoins||0} />
  if (phase === 'countdown') return <Countdown onDone={() => { setPhase('playing'); setShowTip(true) }} warrior={warrior} />
  if (phase === 'victory')   return <VictoryScreen score={score} coins={coins} warrior={warrior} hp={hp} onRestart={() => setPhase('lobby')} onExit={onExit} />
  if (phase === 'gameover')  return <DefeatScreen score={score} combo={maxCombo} correct={correct} total={qIndex} warrior={warrior} onRestart={() => setPhase('lobby')} onExit={onExit} />
  if (!currentQ) return null

  const isBoss = currentQ.boss
  const mult   = Math.min(combo + 1, 5)
  const rank   = getRank(score)
  const tColor = THREAT_COLORS[currentQ.threat]

  return (
    <div className={`wz-arena${shaking ? ' wz-shaking' : ''}`}>
      <div className="wz-grid-bg" />
      <ScreenFlash type={flash} />
      {showCombo && <ComboBurst combo={combo} warrior={warrior} />}
      <KillFeed items={killFeed} />
      {showTip && currentQ && (
        <PowerUpTip concept={currentQ.concept} onDone={() => setShowTip(false)} />
      )}

      {/* HUD */}
      <div className={`wz-hud-top${isBoss ? ' wz-hud-boss' : ''}`}>
        <div className="wz-hud-left">
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
            <span style={{ fontSize:20 }}>{warrior.avatar}</span>
            <div>
              <div style={{ color:warrior.color, fontSize:9, letterSpacing:'0.15em' }}>{warrior.name}</div>
              <div style={{ color:'#333', fontSize:7, letterSpacing:'0.1em' }}>{warrior.title}</div>
            </div>
          </div>
          <ArmorBar hp={hp} maxHp={hp > TOTAL_HP ? hp : TOTAL_HP} />
          <div style={{ marginTop:6, display:'flex', gap:3, alignItems:'center' }}>
            <span style={{ fontSize:8, color:'#333', letterSpacing:'0.1em' }}>COMBO</span>
            {Array.from({length:5}).map((_,i) => (
              <div key={i} style={{ width:12, height:12, background:i<combo?tColor:'#111', border:`1px solid ${i<combo?tColor:'#222'}`, transform:'rotate(45deg)', transition:'all 0.2s', boxShadow:i<combo?`0 0 5px ${tColor}`:'none' }} />
            ))}
            {combo >= 2 && <span style={{ color:tColor, fontSize:11, marginLeft:4, textShadow:`0 0 8px ${tColor}` }}>{mult}×</span>}
          </div>
        </div>

        <div className="wz-hud-center">
          <div style={{ fontSize:8, color:'#555', letterSpacing:'0.2em' }}>SCORE</div>
          <div style={{ fontSize:26, color:rank.color, letterSpacing:'0.05em', lineHeight:1, textShadow:`0 0 20px ${rank.glow}`, fontFamily:"'Share Tech Mono',monospace" }}>{score.toLocaleString()}</div>
          <div style={{ fontSize:8, color:'#ffaa00', letterSpacing:'0.1em', marginTop:2 }}>🪙 {coins}</div>
          <div style={{ fontSize:8, color:rank.color, letterSpacing:'0.15em', opacity:0.7 }}>{rank.rank} · {rank.label}</div>
        </div>

        <div className="wz-hud-right">
          <TacticalTimer seconds={timer} total={TIMER_SECS} />
          <div style={{ textAlign:'center', marginTop:4, fontSize:8, color:'#555', letterSpacing:'0.1em' }}>{qIndex+1}/{queue.length}</div>
        </div>
      </div>

      {/* Threat strip */}
      <div className="wz-threat-strip" style={{ borderColor:tColor }}>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          {isBoss && <span style={{ background:'rgba(245,197,24,0.1)', border:'1px solid #f5c518', color:'#f5c518', fontSize:8, padding:'2px 8px', letterSpacing:'0.2em', animation:'blink 0.8s step-end infinite' }}>⚡ BOSS ENCOUNTER</span>}
          <span style={{ background:`${tColor}18`, border:`1px solid ${tColor}`, color:tColor, fontSize:8, padding:'2px 8px', letterSpacing:'0.15em' }}>▸ {currentQ.threat} THREAT</span>
          <span style={{ color:'#444', fontSize:8 }}>{currentQ.concept}</span>
          <span style={{ color:'#333', fontSize:8 }}>TIER {currentQ.tier}</span>
        </div>
        {mult > 1 && <span style={{ color:tColor, fontSize:9, textShadow:`0 0 8px ${tColor}` }}>+{currentQ.xp*mult} XP · 🪙{currentQ.coins*mult} · {mult}× ACTIVE</span>}
      </div>

      {/* Question */}
      <div className="wz-question-zone">
        <div className={`wz-question-card${isBoss?' wz-boss-card':''}`} style={{ borderColor:isBoss?'#f5c518':tColor+'44' }}>
          {isBoss && <div style={{ position:'absolute', inset:0, pointerEvents:'none', background:'radial-gradient(ellipse at 50% 0%, rgba(245,197,24,0.06) 0%, transparent 70%)' }} />}
          <div style={{ fontSize:15, color:'#e8e8e8', lineHeight:1.75, position:'relative', zIndex:1 }}>
            {currentQ.q}
            <button
              title="Read aloud in Hindi (Sarvam AI)"
              onClick={async () => {
                if (speakingRef.current) return
                speakingRef.current = true
                setSpeakPlaying(true)
                await speak(currentQ.q, 'hi-IN')
                speakingRef.current = false
                setSpeakPlaying(false)
              }}
              style={{ marginLeft:10, background:'transparent', border:`1px solid ${speakPlaying?'#f5c518':'#f5c51844'}`, color: speakPlaying?'#f5c518':'#f5c51888', fontSize:12, padding:'2px 8px', cursor: speakPlaying?'default':'pointer', verticalAlign:'middle', fontFamily:'inherit', transition:'all 0.15s' }}
            >{speakPlaying ? '⏸' : '🔊'}</button>
          </div>
        </div>

        <div className="wz-options">
          {currentQ.opts.map((opt, i) => {
            const isCorrect = i === currentQ.correct, isChosen = i === chosen, revealed = chosen !== null
            let state = 'idle'
            if (revealed) { if (isCorrect) state='correct'; else if (isChosen) state='wrong'; else state='dim' }
            return (
              <button key={i} disabled={chosen!==null} onClick={() => handleAnswer(i)} className={`wz-option wz-option-${state}`}>
                <span className="wz-option-key">{String.fromCharCode(65+i)}</span>
                <span className="wz-option-text">{opt}</span>
                {revealed && isCorrect && <span className="wz-option-xp">+{currentQ.xp*mult} XP · 🪙{currentQ.coins*mult}</span>}
                {revealed && isChosen && !isCorrect && <span style={{ marginLeft:'auto', color:'#ff3333', fontSize:11 }}>✗</span>}
              </button>
            )
          })}
        </div>

        {chosen !== null && (
          <div className={`wz-debrief wz-debrief-${chosen===currentQ.correct?'good':chosen===-1?'timeout':'bad'}`}>
            <div className="wz-debrief-label">{chosen===currentQ.correct?'✓ CORRECT CALL':chosen===-1?'⏱ TIME EXPIRED':'✗ WRONG CALL'}</div>
            <div className="wz-debrief-text">{currentQ.explain}</div>
          </div>
        )}
      </div>
    </div>
  )
}
