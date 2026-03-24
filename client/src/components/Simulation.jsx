
import { useState, useEffect } from 'react'
import { useGameStore, QUESTS, BADGES } from '../store/gameStore.js'
import { speak } from '../sarvam.js'

// ── SCENARIO DATA ────────────────────────────────────────────────────────────
const SCENARIOS = {
  BUDGET: [
    { id: 'sc-001', level: 1, module: 'BUDGET', title: 'Surprise \u20b98,000 Bill',
      description: 'Your phone screen cracked. Repair costs \u20b98,000. You have \u20b95,000 in savings and a credit card with \u20b915,000 limit. What do you do?',
      options: [{ id: 'A', text: 'Use your savings (\u20b95,000) and pay the rest from next salary' },{ id: 'B', text: 'Put the full \u20b98,000 on your credit card' },{ id: 'C', text: 'Take a personal loan' }],
      consequences: { A: { message: 'Good choice. You avoided high-interest debt.', savings_delta: -5000, debrief: 'Using savings for emergencies is exactly what an emergency fund is for. Rebuild it over 2 months.' }, B: { message: 'Risky. Credit card interest (36% p.a.) will cost \u20b9240/month if unpaid.', savings_delta: 0, debrief: 'Credit cards are expensive if not paid in full. Always check the interest rate before swiping.' }, C: { message: 'Unnecessary for this amount. Personal loan fees exceed the benefit.', savings_delta: 0, debrief: 'Personal loans make sense for large planned expenses, not small emergencies. Build a 3-month emergency fund.' } },
    },
    { id: 'sc-002', level: 1, module: 'BUDGET', title: 'Month-End Budget Crunch',
      description: 'It is the 25th. You have \u20b92,000 left. Rent is due in 5 days (\u20b96,000). A friend invites you to a \u20b91,500 dinner. What do you do?',
      options: [{ id: 'A', text: 'Skip the dinner, transfer \u20b92,000 to rent savings' },{ id: 'B', text: 'Go to dinner, borrow rent from family' },{ id: 'C', text: 'Go to dinner, pay rent late (small penalty)' }],
      consequences: { A: { message: 'Disciplined. Rent is secured. Social sacrifice now = financial stability later.', savings_delta: 2000, debrief: 'Prioritising fixed obligations over discretionary spending is a core budgeting habit.' }, B: { message: 'Rent paid but you created a debt with family. Social cost + dependency risk.', savings_delta: -1500, debrief: 'Borrowing from family strains relationships. A monthly budget would prevent this.' }, C: { message: 'Late rent penalty (\u20b9500) + damaged landlord relationship.', savings_delta: -2000, debrief: 'Late payment fees add up. Track fixed expenses first, then plan discretionary spending.' } },
    },
  ],
  CREDIT: [
    { id: 'sc-credit-01', level: 1, module: 'CREDIT', title: 'EMI Trap',
      description: 'A store offers a new phone for \u20b90 down, \u20b92,500/month for 18 months. The phone costs \u20b930,000 outright. You have \u20b930,000 in savings. What do you do?',
      options: [{ id: 'A', text: 'Buy outright with savings \u2014 no interest, done' },{ id: 'B', text: 'Take the EMI \u2014 keep savings liquid' },{ id: 'C', text: 'Skip the phone \u2014 current one still works' }],
      consequences: { A: { message: 'Smart. You paid \u20b930,000 total. EMI would cost \u20b945,000 over 18 months.', savings_delta: -30000, debrief: 'EMIs on consumer goods almost always cost more. Calculate total cost before signing.' }, B: { message: 'You will pay \u20b945,000 for a \u20b930,000 phone. That is \u20b915,000 in interest.', savings_delta: 0, debrief: 'Zero-cost EMI is rarely zero cost. Processing fees and insurance are often bundled in. Read the fine print.' }, C: { message: 'Best financial decision. Avoiding unnecessary debt is always valid.', savings_delta: 0, debrief: 'Lifestyle inflation is the silent wealth killer. Upgrading working devices is a want, not a need.' } },
    },
    { id: 'sc-credit-02', level: 1, module: 'CREDIT', title: 'Credit Score Alert',
      description: 'Your CIBIL score dropped from 780 to 690 after missing one EMI. A loan agent says pay \u20b95,000 to fix it fast. What do you do?',
      options: [{ id: 'A', text: 'Pay the agent \u2014 need the score fixed urgently' },{ id: 'B', text: 'Ignore it \u2014 scores recover on their own' },{ id: 'C', text: 'Pay the missed EMI, set up auto-pay, wait 3-6 months' }],
      consequences: { A: { message: 'Scam. No agent can manually fix a CIBIL score. You lost \u20b95,000.', savings_delta: -5000, debrief: 'Credit score repair scams are common in India. Only time + good behaviour fixes a score. Report to RBI Ombudsman.' }, B: { message: 'Partially correct \u2014 scores do recover, but ignoring the missed EMI compounds the damage.', savings_delta: 0, debrief: 'Missed EMIs stay on your report for 7 years. Address them immediately by paying and setting up auto-debit.' }, C: { message: 'Correct. Clear the overdue amount, automate payments, score recovers in 3-6 months.', savings_delta: 0, debrief: 'Payment history is 35% of your credit score. One missed payment can drop it 50-100 points. Auto-pay is your best protection.' } },
    },
  ],
  SCAM: [
    { id: 'sc-003', level: 2, module: 'SCAM', title: 'UPI Scam Call',
      description: 'You receive a call: Congratulations! You won \u20b950,000 in KBC. Send \u20b9500 processing fee via UPI to claim your prize. The caller has your name and city. What do you do?',
      options: [{ id: 'A', text: 'Hang up immediately and block the number' },{ id: 'B', text: 'Ask for more details before deciding' },{ id: 'C', text: 'Send \u20b9500 \u2014 it is a small amount for \u20b950,000 prize' }],
      consequences: { A: { message: 'Correct. This is a classic advance-fee fraud. You protected yourself.', savings_delta: 0, debrief: 'Legitimate prizes never require upfront payment. Your name and city are easily found online \u2014 that is not proof of legitimacy.' }, B: { message: 'Dangerous. Engaging gives scammers more time to manipulate you with fake documents.', savings_delta: 0, debrief: 'Scammers are trained to answer questions convincingly. The safest response is always to hang up and verify independently.' }, C: { message: 'You lost \u20b9500. After paying, they will ask for more taxes and fees until you stop.', savings_delta: -500, debrief: 'Advance-fee fraud always escalates. The \u20b9500 is just the hook. Report to cybercrime.gov.in.' } },
    },
    { id: 'sc-scam-02', level: 2, module: 'SCAM', title: 'Fake Investment App',
      description: 'An Instagram ad shows a trading app with guaranteed 3% daily returns. A friend already made \u20b920,000 in a week. You have \u20b950,000 to invest. What do you do?',
      options: [{ id: 'A', text: 'Invest \u20b950,000 \u2014 friend proof + 3% daily is life-changing' },{ id: 'B', text: 'Invest a small test amount (\u20b91,000) first' },{ id: 'C', text: 'Report the ad and warn your friend \u2014 3% daily = 1,000% annual, impossible' }],
      consequences: { A: { message: 'Ponzi scheme. The app disappears after collecting enough funds. \u20b950,000 gone.', savings_delta: -50000, debrief: '3% daily = 1,095% annual return. No legitimate investment offers this. These are Ponzi schemes that collapse when new money stops.' }, B: { message: 'The \u20b91,000 profit is bait to get you to invest more. Classic Ponzi hook.', savings_delta: -1000, debrief: 'Ponzi schemes always let early investors withdraw to build trust. Never invest more after an initial win.' }, C: { message: 'Correct. You identified the red flag and protected yourself and your friend.', savings_delta: 0, debrief: 'Red flags: guaranteed returns, daily payouts, social media ads, no SEBI registration. Check sebi.gov.in for registered intermediaries.' } },
    },
  ],
  CRYPTO: [
    { id: 'sc-crypto-01', level: 2, module: 'CRYPTO', title: 'Bitcoin FOMO',
      description: 'Bitcoin just jumped 40% in 3 days. Your friend says put in \u20b920,000 now before it is too late. You have \u20b920,000 in emergency savings. What do you do?',
      options: [{ id: 'A', text: 'Invest only what you can afford to lose \u2014 put in \u20b92,000 max, keep emergency fund intact' },{ id: 'B', text: 'Put in the full \u20b920,000 \u2014 FOMO is real and this is a once-in-a-lifetime chance' },{ id: 'C', text: 'Skip it entirely \u2014 crypto is too risky and you do not understand it' }],
      consequences: { A: { message: 'Smart. You participated without risking your safety net. Crypto can drop 80% overnight.', savings_delta: 0, debrief: 'Never invest more than you can afford to lose completely. FOMO is the #1 cause of crypto losses. 2-5% portfolio allocation to high-risk assets is reasonable.' }, B: { message: 'Dangerous. Bitcoin dropped 55% the following week. Your \u20b920,000 is now \u20b99,000 and you have no emergency fund.', savings_delta: -11000, debrief: 'Crypto is highly volatile. Investing emergency funds in any volatile asset is a critical mistake. Always maintain 3-6 months expenses in stable savings first.' }, C: { message: 'Conservative but valid. Skipping what you do not understand is a legitimate strategy.', savings_delta: 0, debrief: 'Never invest in something you cannot explain. Understand blockchain, wallets, price drivers, and the 30% flat tax on crypto gains in India.' } },
    },
    { id: 'sc-crypto-02', level: 2, module: 'CRYPTO', title: 'Crypto vs Savings',
      description: 'You have \u20b95,000/month to invest. Option A: Fixed Deposit at 7% p.a. Option B: Bitcoin SIP. Option C: Split \u2014 \u20b93,000 FD + \u20b92,000 crypto. Which for a 3-year goal?',
      options: [{ id: 'A', text: 'All in Fixed Deposit \u2014 guaranteed 7% return, capital protected' },{ id: 'B', text: 'All in Bitcoin SIP \u2014 higher potential upside over 3 years' },{ id: 'C', text: 'Split: \u20b93,000 FD + \u20b92,000 crypto \u2014 diversified approach' }],
      consequences: { A: { message: 'Safe and predictable. After 3 years: ~\u20b91,97,000. No surprises, capital protected.', savings_delta: 5000, debrief: 'FDs are ideal for short-term goals where capital protection matters. 7% return beats inflation. Good for emergency fund or near-term goal.' }, B: { message: 'High risk. Bitcoin could 5x or drop 70%. For a 3-year goal, this is gambling, not investing.', savings_delta: 0, debrief: 'Crypto is unsuitable for short-term goals due to extreme volatility. For 3-year goals, use stable instruments.' }, C: { message: 'Balanced. You protect most capital while getting crypto exposure. This is how experienced investors approach it.', savings_delta: 3000, debrief: 'Diversification is the core principle of investing. 60-70% stable assets + 30-40% growth/risk assets is a common strategy.' } },
    },
    { id: 'sc-crypto-03', level: 2, module: 'CRYPTO', title: 'DeFi Yield Trap',
      description: 'A DeFi platform promises 120% APY on your USDT. Fully audited, safe smart contract. You have \u20b930,000 to invest. What do you do?',
      options: [{ id: 'A', text: 'Invest \u20b930,000 \u2014 120% APY is incredible and it is audited' },{ id: 'B', text: 'Research first: check the audit report, team identity, and TVL before investing anything' },{ id: 'C', text: 'Avoid entirely \u2014 120% APY is a red flag, not a feature' }],
      consequences: { A: { message: 'Rug pull. The platform disappeared 2 weeks later. \u20b930,000 gone.', savings_delta: -30000, debrief: 'If APY seems impossibly high, it is. 120% APY is only sustainable through new investor money (Ponzi) or extreme risk. Legitimate DeFi offers 3-15% APY.' }, B: { message: 'Correct process. Research reveals: anonymous team, audit by unknown firm, TVL dropping. You avoided the trap.', savings_delta: 0, debrief: 'DeFi due diligence: (1) Is the team doxxed? (2) Is the audit from a reputable firm? (3) Is TVL growing or shrinking? (4) Can you withdraw anytime?' }, C: { message: 'Correct instinct. Abnormally high yields are the #1 DeFi scam signal.', savings_delta: 0, debrief: 'In crypto, yield = risk. 120% APY means someone is taking on enormous risk to pay you or it is a Ponzi. Sustainable DeFi yields come from real economic activity.' } },
    },
  ],
  INVEST: [
    { id: 'sc-invest-01', level: 3, module: 'INVEST', title: 'Portfolio Allocation',
      description: 'You have \u20b950,000 to invest for 5 years. Choose your allocation across equity mutual funds, FD, and gold.',
      options: [{ id: 'A', text: '100% equity mutual funds \u2014 maximum growth potential' },{ id: 'B', text: '60% equity + 30% FD + 10% gold \u2014 balanced portfolio' },{ id: 'C', text: '100% FD \u2014 safe and guaranteed' }],
      consequences: { A: { message: 'High risk. Equity can give 12-15% CAGR but can also drop 40% in a bad year.', savings_delta: 0, debrief: 'For a 5-year horizon, 100% equity is aggressive but not unreasonable if you can handle volatility. Diversification reduces risk without sacrificing much return.' }, B: { message: 'Balanced and smart. Equity for growth, FD for stability, gold as inflation hedge.', savings_delta: 5000, debrief: 'A 60/30/10 split is a classic balanced portfolio. Equity provides growth, FD provides stability, gold hedges against inflation. Rebalance annually.' }, C: { message: 'Too conservative for a 5-year horizon. FD at 7% barely beats inflation after tax.', savings_delta: 3500, debrief: 'FD interest is taxed as income. At 30% tax bracket, 7% FD = 4.9% post-tax return. Inflation in India averages 5-6%. You are barely breaking even in real terms.' } },
    },
    { id: 'sc-invest-02', level: 3, module: 'INVEST', title: 'SIP vs Lump Sum',
      description: 'You received a \u20b91,00,000 bonus. Markets are at an all-time high. Do you invest all at once or spread it out?',
      options: [{ id: 'A', text: 'Invest all \u20b91,00,000 now \u2014 time in market beats timing the market' },{ id: 'B', text: 'SIP: invest \u20b910,000/month for 10 months \u2014 rupee cost averaging' },{ id: 'C', text: 'Wait for a market correction before investing' }],
      consequences: { A: { message: 'Statistically correct for long horizons. Lump sum outperforms SIP 66% of the time over 10+ years.', savings_delta: 10000, debrief: 'Research shows lump sum investing beats SIP in most market conditions over long periods. However, SIP reduces emotional stress and is better for regular income investors.' }, B: { message: 'Psychologically safer. Rupee cost averaging reduces the risk of investing at the peak.', savings_delta: 8000, debrief: 'SIP is ideal when you cannot predict market direction. It removes the emotional burden of timing and builds discipline. For lump sums, a 3-6 month SIP is a reasonable compromise.' }, C: { message: 'Timing the market is nearly impossible. You may wait forever and miss significant gains.', savings_delta: 0, debrief: 'Time in the market beats timing the market. Missing just the 10 best days in a decade can cut your returns in half. Invest consistently, not speculatively.' } },
    },
    { id: 'sc-invest-03', level: 3, module: 'INVEST', title: 'Risk Runway',
      description: 'You are 25 years old with a stable job. How much of your monthly savings should go into high-risk equity?',
      options: [{ id: 'A', text: '80-90% in equity \u2014 young age = high risk tolerance' },{ id: 'B', text: '50-60% in equity, rest in debt/FD' },{ id: 'C', text: '20% in equity \u2014 safety first at any age' }],
      consequences: { A: { message: 'Aggressive but defensible at 25. You have 35+ years to recover from downturns.', savings_delta: 0, debrief: 'The 100 minus age rule suggests 75% equity at 25. High equity allocation in youth maximises compounding. Ensure you have an emergency fund before investing aggressively.' }, B: { message: 'Balanced and sustainable. Enough equity for growth, enough debt for stability.', savings_delta: 5000, debrief: 'A 60/40 equity/debt split is the classic balanced portfolio. It has historically delivered 8-10% CAGR with lower volatility than pure equity.' }, C: { message: 'Too conservative at 25. Low equity allocation means missing decades of compounding.', savings_delta: 2000, debrief: 'At 25, your biggest asset is time. \u20b91,00,000 invested at 12% CAGR becomes \u20b929,96,000 in 30 years. The same at 7% FD becomes only \u20b97,61,000. Equity matters when you are young.' } },
    },
  ],
  RETIRE: [
    { id: 'sc-retire-01', level: 3, module: 'RETIRE', title: 'Start Early or Start Big',
      description: 'Riya starts investing \u20b95,000/month at age 25. Arjun starts \u20b915,000/month at age 35. Both retire at 60. Who has more?',
      options: [{ id: 'A', text: 'Riya \u2014 starting early beats investing more later' },{ id: 'B', text: 'Arjun \u2014 he invests 3x more per month' },{ id: 'C', text: 'They end up roughly equal' }],
      consequences: { A: { message: 'Correct. Riya: ~\u20b93.2 crore. Arjun: ~\u20b92.1 crore. 10 extra years of compounding wins.', savings_delta: 5000, debrief: 'Compound interest is exponential, not linear. Riya invests \u20b921 lakh total, Arjun invests \u20b954 lakh yet Riya ends up with more. Start investing the day you get your first salary.' }, B: { message: 'Wrong. Despite investing 3x more, Arjun ends up with \u20b91.1 crore less than Riya.', savings_delta: 0, debrief: 'The first 10 years of compounding are the most powerful. Money invested at 25 has 35 years to grow. Money invested at 35 has only 25 years.' }, C: { message: 'Not even close. Riya has 52% more despite investing 61% less total.', savings_delta: 0, debrief: 'This is the power of compound interest. Start early, stay consistent, and let time do the heavy lifting.' } },
    },
    { id: 'sc-retire-02', level: 3, module: 'RETIRE', title: 'EPF vs NPS vs PPF',
      description: 'You are choosing a retirement instrument. EPF (employer-matched), NPS (market-linked, tax benefit), or PPF (guaranteed 7.1%, tax-free). Which do you prioritise?',
      options: [{ id: 'A', text: 'Max out EPF first \u2014 employer match is free money' },{ id: 'B', text: 'NPS for tax benefit + market returns' },{ id: 'C', text: 'PPF for guaranteed tax-free returns' }],
      consequences: { A: { message: 'Correct first step. Employer EPF match is an instant 100% return on your contribution.', savings_delta: 5000, debrief: 'Always max employer-matched contributions first. After that, NPS for additional tax benefits under 80CCD(1B) (\u20b950,000 extra deduction), then PPF for guaranteed tax-free growth.' }, B: { message: 'Good choice for tax efficiency, but only after maxing EPF employer match.', savings_delta: 3000, debrief: 'NPS offers an additional \u20b950,000 tax deduction under 80CCD(1B) beyond the \u20b91.5 lakh 80C limit. Market-linked returns historically 10-12% beat PPF over long horizons.' }, C: { message: 'PPF is safe and tax-free, but you are leaving employer EPF match on the table.', savings_delta: 2000, debrief: 'PPF is excellent for the debt portion of your retirement portfolio. 7.1% tax-free is equivalent to ~10% pre-tax return. But it should complement, not replace, EPF and NPS.' } },
    },
    { id: 'sc-retire-03', level: 3, module: 'RETIRE', title: 'Long Haul Flight',
      description: 'You need \u20b91 crore at retirement in 30 years. How much do you invest monthly at 12% CAGR?',
      options: [{ id: 'A', text: '\u20b92,000/month \u2014 compounding will do the rest' },{ id: 'B', text: '\u20b95,000/month \u2014 steady and achievable' },{ id: 'C', text: '\u20b910,000/month \u2014 better to over-save than under-save' }],
      consequences: { A: { message: '\u20b92,000/month at 12% for 30 years = \u20b970 lakh. Close but short of \u20b91 crore.', savings_delta: 2000, debrief: 'At 12% CAGR, \u20b92,000/month grows to ~\u20b970 lakh in 30 years. You need ~\u20b92,400/month to hit exactly \u20b91 crore. Small increases early make a huge difference.' }, B: { message: 'Correct. \u20b95,000/month at 12% for 30 years = \u20b91.76 crore. You exceed your goal.', savings_delta: 5000, debrief: '\u20b95,000/month is the sweet spot. Increase your SIP by 10% every year (step-up SIP) and you could reach \u20b94+ crore.' }, C: { message: '\u20b910,000/month gives \u20b93.5 crore \u2014 excellent, but may strain current budget unnecessarily.', savings_delta: 10000, debrief: 'Over-saving is rarely a problem, but ensure you are not sacrificing emergency fund or health insurance to invest. Balance present security with future wealth.' } },
    },
  ],
}

// ── OUTCOME STORIES per module ───────────────────────────────────────────────
const OUTCOME_STORIES = {
  BUDGET:  { good: 'You kept your budget intact this month. Small wins compound into financial freedom.', bad: 'Overspending today means borrowing tomorrow. Track every rupee \u2014 it adds up.' },
  CREDIT:  { good: 'Your CIBIL score stays healthy. Banks will offer you better rates when you need a loan.', bad: 'Credit traps are designed to look like deals. Always calculate the total cost, not just the EMI.' },
  SCAM:    { good: 'You spotted the fraud before it cost you. Share this knowledge \u2014 protect your family too.', bad: 'Scammers study psychology. Report every attempt at cybercrime.gov.in to protect others.' },
  CRYPTO:  { good: 'You understood the risk before investing. That discipline separates investors from gamblers.', bad: 'Crypto FOMO has wiped out savings for millions. Never invest what you cannot afford to lose completely.' },
  INVEST:  { good: 'Your portfolio is diversified and growing. Compounding will do the heavy lifting over time.', bad: 'Every year of delay costs you lakhs in compound growth. Start a SIP today, even \u20b9500/month.' },
  RETIRE:  { good: 'Your retirement corpus is on track. Future you will thank present you for starting early.', bad: 'Retirement planning delayed is retirement security denied. The best time to start was yesterday.' },
  FARMER:  { good: 'You protected your harvest income and avoided the moneylender trap. PM-KISAN and KCC are your rights.', bad: 'Informal lenders charge 36-60% interest. Always approach your nearest bank or PACS for crop loans.' },
  WOMAN:   { good: 'Your SHG savings and digital payment skills are building real financial independence.', bad: 'Financial independence starts with one account in your own name. Open a Jan Dhan account today.' },
}

function getScenariosForQuest(quest) {
  const pool = SCENARIOS[quest.module] || SCENARIOS.BUDGET
  return pool.filter(s => s.level <= quest.level).slice(0, quest.target)
}

// ── LISTEN BUTTON ────────────────────────────────────────────────────────────
function ListenBtn({ text, lang = 'en' }) {
  const [playing, setPlaying] = useState(false)
  async function handleSpeak() {
    if (playing) return
    setPlaying(true)
    await speak(text, lang === 'hi' ? 'hi-IN' : 'en-IN')
    setPlaying(false)
  }
  return (
    <button onClick={handleSpeak} title='Listen' style={{ background: 'none', border: '1px solid #2a2a2a', color: playing ? '#f5c518' : '#555', fontFamily: 'inherit', fontSize: 10, padding: '4px 10px', cursor: 'pointer', letterSpacing: '0.08em', display: 'inline-flex', alignItems: 'center', gap: 5, transition: 'all 0.15s' }}>
      <span style={{ fontSize: 12 }}>{playing ? '\u23f8' : '\u{1F50A}'}</span>
      {playing ? 'PLAYING...' : 'LISTEN'}
    </button>
  )
}


// -- XP TOAST
function XPToast({ xp, badge, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t) }, [])
  return (
    <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 1000, background: '#0d1a12', border: '1px solid #00ff88', padding: '16px 24px', fontFamily: "'Share Tech Mono', monospace", animation: 'flip 0.3s ease-out' }}>
      <div style={{ color: '#00ff88', fontSize: 13, letterSpacing: '0.1em', marginBottom: 4 }}>&#9650; +{xp} XP EARNED</div>
      {badge && <div style={{ color: '#f5c518', fontSize: 11 }}>{BADGES[badge]?.icon} BADGE UNLOCKED: {BADGES[badge]?.label}</div>}
    </div>
  )
}

// -- FINANCIAL HEALTH BAR
function HealthBar({ health, maxHealth = 50000 }) {
  const pct = Math.max(0, Math.min(100, ((health + maxHealth) / (maxHealth * 2)) * 100))
  const color = pct > 60 ? '#00ff88' : pct > 35 ? '#ffaa00' : '#ff3333'
  const label = pct > 60 ? 'HEALTHY' : pct > 35 ? 'AT RISK' : 'CRITICAL'
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 9, color: '#444', letterSpacing: '0.12em' }}>FINANCIAL HEALTH</span>
        <span style={{ fontSize: 9, color, letterSpacing: '0.1em' }}>{label} {health >= 0 ? '+' : ''}{health.toLocaleString('en-IN')}</span>
      </div>
      <div style={{ background: '#111', height: 5, border: '1px solid #1a1a1a' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, boxShadow: `0 0 6px ${color}66`, transition: 'width 0.6s ease, background 0.4s ease' }} />
      </div>
    </div>
  )
}

// -- OUTCOME STORY CARD
function OutcomeStoryCard({ module, totalDelta, onBack }) {
  const story = OUTCOME_STORIES[module] || OUTCOME_STORIES.BUDGET
  const isGood = totalDelta >= 0
  const storyText = isGood ? story.good : story.bad
  return (
    <div style={{ background: isGood ? '#0a1a0f' : '#1a0a0a', border: `1px solid ${isGood ? '#1a4a2a' : '#4a1a1a'}`, padding: '20px', marginBottom: 20, animation: 'flip 0.4s ease-out' }}>
      <div style={{ fontSize: 9, color: isGood ? '#00ff88' : '#ff6633', letterSpacing: '0.15em', marginBottom: 10 }}>
        {isGood ? '\u2605 MISSION DEBRIEF' : '\u26a0 MISSION DEBRIEF'}
      </div>
      <div style={{ color: '#ccc', fontSize: 13, lineHeight: 1.8, fontStyle: 'italic', borderLeft: `3px solid ${isGood ? '#00ff88' : '#ff6633'}`, paddingLeft: 14 }}>
        "{storyText}"
      </div>
      <div style={{ marginTop: 14, fontSize: 10, color: '#555' }}>
        NET FINANCIAL IMPACT THIS QUEST: <span style={{ color: isGood ? '#00ff88' : '#ff3333' }}>{totalDelta >= 0 ? '+' : ''}{totalDelta.toLocaleString('en-IN')} IMPACT SCORE</span>
      </div>
    </div>
  )
}

// -- MAIN SIMULATION COMPONENT
export default function Simulation({ questId, onBack, lang = 'en' }) {
  const quest = QUESTS.find(q => q.id === questId)
  const [scenarios] = useState(() => quest ? getScenariosForQuest(quest) : [])
  const [current, setCurrent] = useState(0)
  const [outcome, setOutcome] = useState(null)
  const [toast, setToast] = useState(null)
  const [questDone, setQuestDone] = useState(false)
  const [healthDelta, setHealthDelta] = useState(0)

  const { progressQuest, updateStreak, awardBadge } = useGameStore()

  useEffect(() => {
    if (!quest) return
    updateStreak()
    awardBadge('FIRST_BLOOD')
  }, [questId])

  function decide(optionId) {
    const scenario = scenarios[current]
    const consequence = scenario.consequences[optionId] || { message: 'Decision recorded.', savings_delta: 0, debrief: 'Keep practising to build better financial habits.' }
    setOutcome({ outcome: consequence, debrief: consequence.debrief })
    setHealthDelta(d => d + (consequence.savings_delta || 0))
    const completed = progressQuest(questId)
    if (completed) {
      setToast({ xp: quest.xpReward, badge: quest.badge })
      setQuestDone(true)
    } else {
      setToast({ xp: Math.round(quest.xpReward / quest.target), badge: null })
    }
  }

  function next() {
    setOutcome(null)
    setCurrent(c => c + 1)
  }

  if (!quest) return (
    <div style={{ padding: 40, fontFamily: "'Share Tech Mono', monospace", color: '#ff3333' }}>
      QUEST NOT FOUND -- SELECT A QUEST FROM THE BOARD
    </div>
  )

  const scenario = scenarios[current]
  const isComplete = current >= scenarios.length || questDone

  return (
    <div style={{ fontFamily: "'Share Tech Mono', monospace", maxWidth: 720, margin: '0 auto', padding: '0 16px 40px' }}>

      {toast && <XPToast xp={toast.xp} badge={toast.badge} onDone={() => setToast(null)} />}

      {/* -- QUEST HEADER */}
      <div style={{ borderBottom: '1px solid #1a1a1a', padding: '16px 0', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ color: '#444', fontSize: 10, letterSpacing: '0.15em', marginBottom: 4 }}>ACTIVE QUEST // {quest.module}</div>
            <div style={{ color: '#f5c518', fontSize: 16, letterSpacing: '0.1em' }}>{quest.code} -- {quest.title}</div>
            <div style={{ color: '#555', fontSize: 11, marginTop: 4 }}>{quest.financialSkill}</div>
          </div>
          <button onClick={onBack} style={{ background: 'none', border: '1px solid #2a2a2a', color: '#555', fontFamily: 'inherit', fontSize: 11, padding: '6px 12px', cursor: 'pointer', letterSpacing: '0.08em' }}>
            &#8592; BOARD
          </button>
        </div>

        {/* Progress dots */}
        <div style={{ display: 'flex', gap: 6, marginTop: 12, alignItems: 'center' }}>
          {scenarios.map((_, i) => (
            <div key={i} style={{ width: 10, height: 10, background: i < current ? '#00ff88' : i === current ? '#f5c518' : '#1a1a1a', border: `1px solid ${i < current ? '#00ff88' : i === current ? '#f5c518' : '#2a2a2a'}`, transition: 'all 0.3s' }} />
          ))}
          <span style={{ color: '#444', fontSize: 10, marginLeft: 8 }}>{Math.min(current + 1, scenarios.length)}/{scenarios.length} SCENARIOS</span>
          <span style={{ marginLeft: 'auto', color: '#f5c518', fontSize: 11 }}>+{quest.xpReward} XP ON COMPLETE</span>
        </div>

        {/* Financial Health Bar */}
        <HealthBar health={healthDelta} />
      </div>

      {/* -- QUEST COMPLETE */}
      {isComplete ? (
        <div style={{ textAlign: 'center', padding: '20px 20px 0' }}>
          <div style={{ color: '#00ff88', fontSize: 32, marginBottom: 12 }}>&#10003;</div>
          <div style={{ color: '#00ff88', fontSize: 16, letterSpacing: '0.15em', marginBottom: 8 }}>QUEST COMPLETE</div>
          <div style={{ color: '#f5c518', fontSize: 13, marginBottom: 4 }}>{quest.code} -- {quest.title}</div>
          <div style={{ color: '#555', fontSize: 11, marginBottom: 20 }}>{BADGES[quest.badge]?.icon} {BADGES[quest.badge]?.label} BADGE EARNED</div>
          <OutcomeStoryCard module={quest.module} totalDelta={healthDelta} onBack={onBack} />
          <button className="board-btn green" onClick={onBack}>&#8592; RETURN TO BOARD</button>
        </div>
      ) : scenario ? (
        <div className="flip-in">
          {/* -- SCENARIO CARD */}
          <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', padding: '20px', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={{ color: '#444', fontSize: 10, letterSpacing: '0.15em' }}>SCENARIO {String(current + 1).padStart(2, '0')} // {scenario.module}</div>
              <ListenBtn text={scenario.description} lang={lang} />
            </div>
            <div style={{ color: '#f5c518', fontSize: 14, letterSpacing: '0.08em', marginBottom: 12 }}>{scenario.title}</div>
            <div style={{ color: '#aaa', fontSize: 13, lineHeight: 1.7, borderLeft: '2px solid #1a1a1a', paddingLeft: 12 }}>{scenario.description}</div>
          </div>

          {/* -- OPTIONS */}
          {!outcome ? (
            <div>
              <div style={{ color: '#333', fontSize: 10, letterSpacing: '0.15em', marginBottom: 10 }}>SELECT DECISION:</div>
              {scenario.options.map(opt => (
                <button key={opt.id} className="option-btn" onClick={() => decide(opt.id)}>
                  <span style={{ color: '#f5c518', marginRight: 12 }}>[{opt.id}]</span>
                  {opt.text}
                </button>
              ))}
            </div>
          ) : (
            <div className="flip-in">
              {/* -- OUTCOME */}
              <div style={{ background: outcome.outcome?.savings_delta >= 0 ? '#0a1a0f' : '#1a0a0a', border: `1px solid ${outcome.outcome?.savings_delta >= 0 ? '#1a4a2a' : '#4a1a1a'}`, padding: '16px', marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ color: outcome.outcome?.savings_delta >= 0 ? '#00ff88' : '#ff3333', fontSize: 11, letterSpacing: '0.15em' }}>
                    {outcome.outcome?.savings_delta >= 0 ? '&#9650; GOOD DECISION' : '&#9660; RISKY CHOICE'}
                    {outcome.outcome?.savings_delta !== 0 && (
                      <span style={{ marginLeft: 12 }}>{outcome.outcome?.savings_delta >= 0 ? '+' : ''}&#8377;{Math.abs(outcome.outcome?.savings_delta).toLocaleString('en-IN')} IMPACT</span>
                    )}
                  </div>
                  <ListenBtn text={outcome.outcome?.message} lang={lang} />
                </div>
                <div style={{ color: '#aaa', fontSize: 13, lineHeight: 1.6 }}>{outcome.outcome?.message}</div>
              </div>

              {/* -- AI DEBRIEF */}
              <div style={{ background: '#0d0d0d', border: '1px solid #1a2a1a', padding: '16px', marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ color: '#00ff88', fontSize: 10, letterSpacing: '0.15em' }}>&#9672; AI DEBRIEF // FINANCIAL INSIGHT</div>
                  <ListenBtn text={outcome.debrief} lang={lang} />
                </div>
                <div style={{ color: '#888', fontSize: 12, lineHeight: 1.7 }}>{outcome.debrief}</div>
              </div>

              <button className="board-btn green" onClick={current < scenarios.length - 1 ? next : () => setQuestDone(true)}>
                {current < scenarios.length - 1 ? 'NEXT SCENARIO &#8594;' : 'COMPLETE QUEST &#10003;'}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
