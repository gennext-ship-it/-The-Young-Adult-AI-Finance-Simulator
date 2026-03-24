import { useState } from 'react'
import { STRINGS } from '../i18n.js'

const TRACKS = [
  {
    id: 'student', icon: '\u{1F393}', label: 'STUDENT', labelHi: '\u091B\u093E\u0924\u094D\u0930',
    desc: 'College / school \u2014 pocket money, first bank account',
    descHi: '\u0915\u0949\u0932\u0947\u091C / \u0938\u094D\u0915\u0942\u0932 \u2014 \u091C\u0947\u092C \u0916\u0930\u0447, \u092A\u0939\u0932\u093E \u092C\u0948\u0902\u0915 \u0916\u093E\u0924\u093E',
    color: '#4a9aff',
  },
  {
    id: 'young', icon: '\u{1F4BC}', label: 'YOUNG ADULT', labelHi: '\u092F\u0941\u0935\u093E',
    desc: 'First job \u2014 SIP, tax, UPI scams, emergency fund',
    descHi: '\u092A\u0939\u0932\u0940 \u0928\u094C\u0915\u0930\u0940 \u2014 SIP, \u091F\u0948\u0915\u094D\u0938, UPI \u0938\u094D\u0915\u0948\u092E, \u0907\u092E\u0930\u091C\u0947\u0902\u0938\u0940 \u092B\u0902\u0921',
    color: '#00ff88',
  },
  {
    id: 'pro', icon: '\u{1F680}', label: 'PROFESSIONAL', labelHi: '\u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932',
    desc: 'Mid-career \u2014 FIRE, crypto risk, advanced investing',
    descHi: '\u092E\u093F\u0921-\u0915\u0930\u093F\u092F\u0930 \u2014 FIRE, \u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B \u0930\u093F\u0938\u094D\u0915, \u090F\u0921\u0935\u093E\u0902\u0938\u094D\u0921 \u0907\u0928\u094D\u0935\u0947\u0938\u094D\u091F\u093F\u0902\u0917',
    color: '#f5c518',
  },
  {
    id: 'farmer', icon: '\u{1F9D1}\u200D\u{1F33E}', label: 'FARMER', labelHi: '\u0915\u093F\u0938\u093E\u0928',
    desc: 'Kisan \u2014 crop loans, seasonal income, PM-KISAN, moneylender traps',
    descHi: '\u0915\u093F\u0938\u093E\u0928 \u2014 \u092B\u0938\u0932 \u0932\u094B\u0928, \u092E\u094C\u0938\u092E\u0940 \u0906\u092E\u0926\u0928\u0940, PM-KISAN, \u0938\u093E\u0939\u0942\u0915\u093E\u0930 \u0938\u0947 \u092C\u091A\u093E\u0935',
    color: '#88cc44',
  },
  {
    id: 'woman', icon: '\u{1F469}\u200D\u{1F4BC}', label: 'WOMAN', labelHi: '\u092E\u0939\u093F\u0932\u093E',
    desc: 'SHG savings, household budget, digital payment safety, independence',
    descHi: 'SHG \u092C\u091A\u0924, \u0918\u0930\u0947\u0932\u0942 \u092C\u091C\u091F, \u0921\u093F\u091C\u093F\u091F\u0932 \u092D\u0941\u0917\u0924\u093E\u0928 \u0938\u0941\u0930\u0915\u094D\u0937\u093E, \u0906\u0930\u094D\u0925\u093F\u0915 \u0906\u091C\u093C\u093E\u0926\u0940',
    color: '#ff88cc',
  },
]

const FOCUS_OPTIONS = [
  { id: 'savings',   icon: '\u{1F4B0}', label: 'Savings',     labelHi: '\u092C\u091A\u0924'           },
  { id: 'investing', icon: '\u{1F4C8}', label: 'Investing',   labelHi: '\u0928\u093F\u0935\u0947\u0936'         },
  { id: 'debt',      icon: '\u2694\uFE0F', label: 'Debt',     labelHi: '\u0915\u0930\u094D\u091C'          },
  { id: 'scams',     icon: '\u{1F512}', label: 'Scam Safety', labelHi: '\u0938\u094D\u0915\u0948\u092E \u0938\u0941\u0930\u0915\u094D\u0937\u093E' },
  { id: 'tax',       icon: '\u{1F4CB}', label: 'Tax',         labelHi: '\u091F\u0948\u0915\u094D\u0938'         },
  { id: 'crypto',    icon: '\u20BF',    label: 'Crypto',      labelHi: '\u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B'      },
  { id: 'insurance', icon: '\u{1F6E1}', label: 'Insurance',   labelHi: '\u092C\u0940\u092E\u093E'         },
  { id: 'farming',   icon: '\u{1F33E}', label: 'Farming',     labelHi: '\u0916\u0947\u0924\u0940'         },
]

const XP_BONUS = { student: 100, young: 150, pro: 200, farmer: 175, woman: 175 }

export default function Onboarding({ lang = 'en', onLangToggle, onComplete }) {
  const [step, setStep]   = useState(0)
  const [track, setTrack] = useState(null)
  const [focus, setFocus] = useState([])
  const [name, setName]   = useState('')
  const [goal, setGoal]   = useState('')

  const hi = lang === 'hi'
  const s  = STRINGS[lang] || STRINGS.en

  function toggleFocus(id) {
    setFocus(f => f.includes(id) ? f.filter(x => x !== id) : f.length < 3 ? [...f, id] : f)
  }

  function finish() {
    onComplete({
      name:       name.trim() || 'Agent',
      track:      track?.id || 'young',
      focusAreas: focus,
      goal:       goal.trim(),
      xpBonus:    XP_BONUS[track?.id] || 100,
    })
  }

  const steps = [
    <div key="welcome" className="ob-step">
      <div className="ob-logo">\u26A1</div>
      <div className="ob-title">{hi ? '\u0926 \u092F\u0902\u0917 \u090F\u0921\u0932\u094D\u091F' : 'THE YOUNG ADULT'}</div>
      <div className="ob-subtitle">{hi ? 'AI \u092B\u093E\u0907\u0928\u0947\u0902\u0938 \u0938\u093F\u092E\u094D\u092F\u0941\u0932\u0947\u091F\u0930' : 'AI FINANCE SIMULATOR'}</div>
      <div className="ob-desc">
        {hi ? '\u092D\u093E\u0930\u0924 \u0915\u0947 \u0939\u0930 \u0928\u093E\u0917\u0930\u093F\u0915 \u0915\u0947 \u0932\u093F\u090F \u2014 \u0917\u0947\u092E\u093F\u092B\u093E\u0907\u0921 \u092B\u093E\u0907\u0928\u0947\u0902\u0936\u093F\u092F\u0932 \u0932\u093F\u091F\u0930\u0947\u0938\u0940\u0964' : 'Gamified financial literacy for every Indian. Real decisions. Real consequences.'}
      </div>
      <div style={{ display:'flex', gap:10, marginTop:24, flexWrap:'wrap', justifyContent:'center' }}>
        {['\u{1F4B0} BUDGET','\u{1F4C8} INVEST','\u{1F512} SCAM SAFETY','\u26F0 MOUNTAIN','\u26A1 ARENA','\u{1F9D1}\u200D\u{1F33E} KISAN','\u{1F469}\u200D\u{1F4BC} WOMEN'].map(tag => (
          <span key={tag} className="ob-tag">{tag}</span>
        ))}
      </div>
      <button className="ob-btn" style={{ marginTop:32 }} onClick={() => setStep(1)}>
        {hi ? '\u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902 \u2192' : 'GET STARTED \u2192'}
      </button>
      {onLangToggle && (
        <button className="ob-lang-btn" onClick={onLangToggle}>{s.langToggle}</button>
      )}
    </div>,

    <div key="name" className="ob-step">
      <div className="ob-step-label">{hi ? '\u091A\u0930\u0923 1 / 4' : 'STEP 1 / 4'}</div>
      <div className="ob-title" style={{ fontSize:20 }}>{hi ? '\u0906\u092A\u0915\u093E \u0928\u093E\u092E \u0915\u094D\u092F\u093E \u0939\u0948?' : "WHAT'S YOUR NAME?"}</div>
      <div className="ob-desc">{hi ? '\u0939\u092E \u0906\u092A\u0915\u094B \u090F\u091C\u0947\u0902\u091F \u0915\u0939\u0947\u0902\u0917\u0947\u0964' : "We'll call you Agent if you skip."}</div>
      <input className="ob-input" placeholder={hi ? '\u0905\u092A\u0928\u093E \u0928\u093E\u092E \u0932\u093F\u0916\u0947\u0902...' : 'Enter your name...'} value={name} maxLength={24} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && setStep(2)} autoFocus />
      <div style={{ display:'flex', gap:10, marginTop:24 }}>
        <button className="ob-btn-ghost" onClick={() => setStep(0)}>\u2190 {hi ? '\u0935\u093E\u092A\u0938' : 'BACK'}</button>
        <button className="ob-btn" onClick={() => setStep(2)}>{hi ? '\u0906\u0917\u0947 \u2192' : 'NEXT \u2192'}</button>
      </div>
    </div>,

    <div key="track" className="ob-step">
      <div className="ob-step-label">{hi ? '\u091A\u0930\u0923 2 / 4' : 'STEP 2 / 4'}</div>
      <div className="ob-title" style={{ fontSize:20 }}>{hi ? '\u0905\u092A\u0928\u093E \u091F\u094D\u0930\u0948\u0915 \u091A\u0941\u0928\u0947\u0902' : 'SELECT YOUR TRACK'}</div>
      <div className="ob-desc">{hi ? '\u092F\u0939 \u0906\u092A\u0915\u0947 \u0938\u0935\u093E\u0932 \u0914\u0930 \u092A\u0930\u093F\u0926\u0943\u0936\u094D\u092F \u0924\u092F \u0915\u0930\u0947\u0917\u093E\u0964' : 'This shapes your questions and scenarios.'}</div>
      <div className="ob-track-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
        {TRACKS.map(t => (
          <div key={t.id} className={`ob-track-card${track?.id === t.id ? ' ob-track-selected' : ''}`}
            style={{ borderColor: track?.id === t.id ? t.color : '#1a1a1a', boxShadow: track?.id === t.id ? `0 0 20px ${t.color}33` : 'none' }}
            onClick={() => setTrack(t)}>
            <div style={{ fontSize:28, marginBottom:8 }}>{t.icon}</div>
            <div style={{ color: track?.id === t.id ? t.color : '#888', fontSize:11, letterSpacing:'0.12em', marginBottom:4 }}>{hi ? t.labelHi : t.label}</div>
            <div style={{ color:'#444', fontSize:9, lineHeight:1.5 }}>{hi ? t.descHi : t.desc}</div>
            {track?.id === t.id && <div style={{ marginTop:8, fontSize:9, color:t.color }}>+{XP_BONUS[t.id]} XP {hi ? '\u092C\u094B\u0928\u0938' : 'BONUS'}</div>}
          </div>
        ))}
      </div>
      <div style={{ display:'flex', gap:10, marginTop:24 }}>
        <button className="ob-btn-ghost" onClick={() => setStep(1)}>\u2190 {hi ? '\u0935\u093E\u092A\u0938' : 'BACK'}</button>
        <button className="ob-btn" disabled={!track} onClick={() => setStep(3)} style={{ opacity: track ? 1 : 0.4, cursor: track ? 'pointer' : 'not-allowed' }}>{hi ? '\u0906\u0917\u0947 \u2192' : 'NEXT \u2192'}</button>
      </div>
    </div>,

    <div key="focus" className="ob-step">
      <div className="ob-step-label">{hi ? '\u091A\u0930\u0923 3 / 4' : 'STEP 3 / 4'}</div>
      <div className="ob-title" style={{ fontSize:20 }}>{hi ? '\u092B\u094B\u0915\u0938 \u090F\u0930\u093F\u092F\u093E \u091A\u0941\u0928\u0947\u0902' : 'PICK YOUR FOCUS AREAS'}</div>
      <div className="ob-desc">{hi ? '\u0905\u0927\u093F\u0915\u0924\u092E 3 \u091A\u0941\u0928\u0947\u0902\u0964' : "Pick up to 3. We'll prioritize these topics."}</div>
      <div className="ob-focus-grid">
        {FOCUS_OPTIONS.map(f => {
          const sel = focus.includes(f.id)
          return (
            <div key={f.id} className={`ob-focus-chip${sel ? ' ob-focus-selected' : ''}`} onClick={() => toggleFocus(f.id)}>
              <span style={{ fontSize:16 }}>{f.icon}</span>
              <span>{hi ? f.labelHi : f.label}</span>
            </div>
          )
        })}
      </div>
      <div style={{ display:'flex', gap:10, marginTop:24 }}>
        <button className="ob-btn-ghost" onClick={() => setStep(2)}>\u2190 {hi ? '\u0935\u093E\u092A\u0938' : 'BACK'}</button>
        <button className="ob-btn" onClick={() => setStep(4)}>{hi ? '\u0906\u0917\u0947 \u2192' : 'NEXT \u2192'}</button>
      </div>
    </div>,

    <div key="goal" className="ob-step">
      <div className="ob-step-label">{hi ? '\u091A\u0930\u0923 4 / 4' : 'STEP 4 / 4'}</div>
      <div className="ob-title" style={{ fontSize:20 }}>{hi ? '\u0906\u092A\u0915\u093E \u092B\u093E\u0907\u0928\u0947\u0902\u0936\u093F\u092F\u0932 \u0917\u094B\u0932?' : 'YOUR FINANCIAL GOAL?'}</div>
      <div className="ob-desc">{hi ? '\u090F\u0915 \u0932\u093E\u0907\u0928 \u092E\u0947\u0902 \u0932\u093F\u0916\u0947\u0902\u0964' : "One line \u2014 this will remind you why you're here."}</div>
      <input className="ob-input" placeholder={hi ? '\u091C\u0948\u0938\u0947: 25 \u0938\u093E\u0932 \u092E\u0947\u0902 1 \u0915\u0930\u094B\u0921\u093C \u092C\u091A\u093E\u0928\u093E' : 'e.g. Save \u20B91 crore by age 30'} value={goal} maxLength={60} onChange={e => setGoal(e.target.value)} onKeyDown={e => e.key === 'Enter' && finish()} />
      <div className="ob-summary">
        <div className="ob-summary-row"><span className="ob-summary-label">{hi ? '\u090F\u091C\u0947\u0902\u091F' : 'AGENT'}</span><span className="ob-summary-val">{name.trim() || 'AGENT'}</span></div>
        <div className="ob-summary-row"><span className="ob-summary-label">{hi ? '\u091F\u094D\u0930\u0948\u0915' : 'TRACK'}</span><span className="ob-summary-val" style={{ color: track?.color }}>{track ? (hi ? track.labelHi : track.label) : '\u2014'}</span></div>
        <div className="ob-summary-row"><span className="ob-summary-label">{hi ? '\u092B\u094B\u0915\u0938' : 'FOCUS'}</span><span className="ob-summary-val">{focus.length > 0 ? focus.map(id => FOCUS_OPTIONS.find(f => f.id === id)?.[hi ? 'labelHi' : 'label']).join(' \u00B7 ') : '\u2014'}</span></div>
        <div className="ob-summary-row"><span className="ob-summary-label">{hi ? 'XP \u092C\u094B\u0928\u0938' : 'XP BONUS'}</span><span className="ob-summary-val" style={{ color:'#f5c518' }}>+{XP_BONUS[track?.id] || 100}</span></div>
      </div>
      <div style={{ display:'flex', gap:10, marginTop:24 }}>
        <button className="ob-btn-ghost" onClick={() => setStep(3)}>\u2190 {hi ? '\u0935\u093E\u092A\u0938' : 'BACK'}</button>
        <button className="ob-btn ob-btn-launch" onClick={finish}>{hi ? '\u{1F680} \u092E\u093F\u0936\u0928 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902' : '\u{1F680} LAUNCH MISSION'}</button>
      </div>
    </div>,
  ]

  return (
    <div className="ob-container">
      <div className="ob-card">
        {step > 0 && (
          <div className="ob-progress">
            <div className="ob-progress-fill" style={{ width: `${(step / 4) * 100}%` }} />
          </div>
        )}
        {steps[step]}
      </div>
    </div>
  )
}