require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

console.log('Seeding database...');

// Demo users
const users = [
  { email: 'player.new@tya.dev',  password: 'TestPass@123', role: 'player', level: 1 },
  { email: 'player.mid@tya.dev',  password: 'TestPass@123', role: 'player', level: 2 },
  { email: 'player.pro@tya.dev',  password: 'TestPass@123', role: 'player', level: 3 },
  { email: 'player.debt@tya.dev', password: 'TestPass@123', role: 'player', level: 1 },
  { email: 'educator@tya.dev',    password: 'EduPass@456',  role: 'educator', level: 1 },
  { email: 'ngo@tya.dev',         password: 'NgoPass@456',  role: 'educator', level: 1 },
  { email: 'admin@tya.dev',       password: 'AdminPass@789', role: 'admin', level: 1 },
];

const insertUser = db.prepare('INSERT OR IGNORE INTO users (id, email, password, role, level) VALUES (?, ?, ?, ?, ?)');
users.forEach(u => insertUser.run(uuidv4(), u.email, bcrypt.hashSync(u.password, 10), u.role, u.level));

// Demo scenarios
const scenarios = [
  {
    id: 'sc-001', level: 1,
    title: 'Surprise ₹8,000 Bill',
    description: 'Your phone screen cracked. Repair costs ₹8,000. You have ₹5,000 in savings and a credit card with ₹15,000 limit. What do you do?',
    options: JSON.stringify([
      { id: 'A', text: 'Use your savings (₹5,000) and pay the rest from next salary' },
      { id: 'B', text: 'Put the full ₹8,000 on your credit card' },
      { id: 'C', text: 'Take a personal loan' }
    ]),
    consequences: JSON.stringify({
      A: { message: 'Good choice. You avoided high-interest debt. Savings reduced but no interest cost.', savings_delta: -5000, debrief: 'Using savings for emergencies is exactly what an emergency fund is for. Consider rebuilding it over the next 2 months.' },
      B: { message: 'Risky. Credit card interest (36% p.a.) will cost you ₹240/month if unpaid.', savings_delta: 0, debrief: 'Credit cards are expensive if not paid in full each month. Always check the interest rate before swiping.' },
      C: { message: 'Unnecessary for this amount. Personal loan interest + processing fees exceed the benefit.', savings_delta: 0, debrief: 'Personal loans make sense for large planned expenses, not small emergencies. Build an emergency fund of 3 months expenses.' }
    })
  },
  {
    id: 'sc-002', level: 1,
    title: 'Month-End Budget Crunch',
    description: 'It is the 25th. You have ₹2,000 left. Rent is due in 5 days (₹6,000). A friend invites you to a ₹1,500 dinner. What do you do?',
    options: JSON.stringify([
      { id: 'A', text: 'Skip the dinner, transfer ₹2,000 to rent savings' },
      { id: 'B', text: 'Go to dinner, borrow rent from family' },
      { id: 'C', text: 'Go to dinner, pay rent late (small penalty)' }
    ]),
    consequences: JSON.stringify({
      A: { message: 'Disciplined. Rent is secured. Social sacrifice now = financial stability later.', savings_delta: 2000, debrief: 'Prioritising fixed obligations over discretionary spending is a core budgeting habit.' },
      B: { message: 'Rent paid but you created a debt with family. Social cost + dependency risk.', savings_delta: -1500, debrief: 'Borrowing from family strains relationships. A monthly budget would prevent this situation.' },
      C: { message: 'Late rent penalty (₹500) + damaged landlord relationship. Expensive dinner.', savings_delta: -2000, debrief: 'Late payment fees add up. Track your fixed expenses first, then plan discretionary spending.' }
    })
  },
  // ── CRYPTO MODULE (level 2) ──────────────────────────────────────────
  {
    id: 'sc-crypto-01', level: 2,
    module: 'CRYPTO',
    title: 'BITCOIN FOMO',
    description: 'Bitcoin just jumped 40% in 3 days. Your friend says "it will hit 10x — put in ₹20,000 now before it is too late." You have ₹20,000 in emergency savings. What do you do?',
    options: JSON.stringify([
      { id: 'A', text: 'Invest only what you can afford to lose — put in ₹2,000 max, keep emergency fund intact' },
      { id: 'B', text: 'Put in the full ₹20,000 — FOMO is real and this is a once-in-a-lifetime chance' },
      { id: 'C', text: 'Skip it entirely — crypto is too risky and you do not understand it' }
    ]),
    consequences: JSON.stringify({
      A: { message: 'Smart. You participated without risking your safety net. Crypto can drop 80% overnight.', savings_delta: 0, debrief: 'The golden rule: never invest more than you can afford to lose completely. FOMO is the #1 cause of crypto losses. A 2–5% portfolio allocation to high-risk assets is considered reasonable.' },
      B: { message: 'Dangerous. Bitcoin dropped 55% the following week. Your ₹20,000 is now ₹9,000 — and you have no emergency fund.', savings_delta: -11000, debrief: 'Crypto is highly volatile. Investing emergency funds in any volatile asset is a critical mistake. Always maintain 3–6 months of expenses in stable, liquid savings first.' },
      C: { message: 'Conservative but valid. Skipping what you do not understand is a legitimate strategy.', savings_delta: 0, debrief: 'Never invest in something you cannot explain. Before entering crypto, understand: what blockchain is, how wallets work, what drives price, and the tax implications in India (30% flat tax on crypto gains).' }
    })
  },
  {
    id: 'sc-crypto-02', level: 2,
    module: 'CRYPTO',
    title: 'CRYPTO VS SAVINGS',
    description: 'You have ₹5,000/month to invest. Option A: Fixed Deposit at 7% p.a. Option B: Bitcoin SIP (₹5,000/month). Option C: Split — ₹3,000 FD + ₹2,000 crypto. Which do you choose for a 3-year goal?',
    options: JSON.stringify([
      { id: 'A', text: 'All in Fixed Deposit — guaranteed 7% return, capital protected' },
      { id: 'B', text: 'All in Bitcoin SIP — higher potential upside over 3 years' },
      { id: 'C', text: 'Split: ₹3,000 FD + ₹2,000 crypto — diversified approach' }
    ]),
    consequences: JSON.stringify({
      A: { message: 'Safe and predictable. After 3 years: ~₹1,97,000. No surprises, capital protected.', savings_delta: 5000, debrief: 'FDs are ideal for short-term goals (1–3 years) where capital protection matters. The 7% return beats inflation. Good choice for an emergency fund or near-term goal.' },
      B: { message: 'High risk. Bitcoin could 5x or drop 70%. For a 3-year goal, this is gambling, not investing.', savings_delta: 0, debrief: 'Crypto is unsuitable for short-term goals due to extreme volatility. It may work for a 10+ year horizon with money you can afford to lose. For 3-year goals, use stable instruments.' },
      C: { message: 'Balanced. You protect most of your capital while getting crypto exposure. This is how experienced investors approach it.', savings_delta: 3000, debrief: 'Diversification is the core principle of investing. Allocating 60–70% to stable assets and 30–40% to growth/risk assets is a common strategy. Adjust based on your risk tolerance and timeline.' }
    })
  },
  {
    id: 'sc-crypto-03', level: 2,
    module: 'CRYPTO',
    title: 'DEFI YIELD TRAP',
    description: 'A DeFi platform promises 120% APY on your USDT. "Fully audited, safe smart contract." You have ₹30,000 to invest. What do you do?',
    options: JSON.stringify([
      { id: 'A', text: 'Invest ₹30,000 — 120% APY is incredible and it is audited' },
      { id: 'B', text: 'Research first: check the audit report, team identity, and TVL before investing anything' },
      { id: 'C', text: 'Avoid entirely — 120% APY is a red flag, not a feature' }
    ]),
    consequences: JSON.stringify({
      A: { message: 'Rug pull. The platform disappeared 2 weeks later. ₹30,000 gone.', savings_delta: -30000, debrief: 'If APY seems impossibly high, it is. 120% APY is only sustainable through new investor money (Ponzi) or extreme risk. Legitimate DeFi protocols offer 3–15% APY. Always verify: team identity, audit firm reputation, TVL trend, and exit mechanisms.' },
      B: { message: 'Correct process. Research reveals: anonymous team, audit by unknown firm, TVL dropping. You avoided the trap.', savings_delta: 0, debrief: 'Due diligence checklist for DeFi: (1) Is the team doxxed? (2) Is the audit from a reputable firm like CertiK or Trail of Bits? (3) Is TVL growing or shrinking? (4) Is there a time-lock on admin keys? (5) Can you withdraw anytime?' },
      C: { message: 'Correct instinct. Abnormally high yields are the #1 DeFi scam signal.', savings_delta: 0, debrief: 'In crypto, yield = risk. 120% APY means someone is taking on enormous risk to pay you — or it is a Ponzi. Sustainable DeFi yields come from real economic activity: trading fees, lending interest, or staking rewards. Anything above 20% APY deserves extreme scrutiny.' }
    })
  },
  // ── SCAM MODULE (level 2) ─────────────────────────────────────────────
  {
    id: 'sc-003', level: 2,
    module: 'SCAM',
    title: 'UPI SCAM CALL',
    description: 'You receive a call: "Congratulations! You won ₹50,000 in KBC. Send ₹500 processing fee via UPI to claim your prize." The caller has your name and city. What do you do?',
    options: JSON.stringify([
      { id: 'A', text: 'Hang up immediately and block the number' },
      { id: 'B', text: 'Ask for more details before deciding' },
      { id: 'C', text: 'Send ₹500 — it is a small amount for ₹50,000 prize' }
    ]),
    consequences: JSON.stringify({
      A: { message: 'Correct. This is a classic advance-fee fraud. You protected yourself.', savings_delta: 0, debrief: 'Legitimate prizes never require upfront payment. Your name and city are easily found online — that is not proof of legitimacy.' },
      B: { message: 'Dangerous. Engaging gives scammers more time to manipulate you with fake documents.', savings_delta: 0, debrief: 'Scammers are trained to answer questions convincingly. The safest response is always to hang up and verify independently.' },
      C: { message: 'You lost ₹500. After paying, they will ask for more "taxes" and "fees" until you stop.', savings_delta: -500, debrief: 'Advance-fee fraud always escalates. The ₹500 is just the hook. Report to cybercrime.gov.in.' }
    })
  }
];

const insertScenario = db.prepare('INSERT OR IGNORE INTO scenarios (id, level, module, title, description, options, consequences) VALUES (?, ?, ?, ?, ?, ?, ?)');
scenarios.forEach(s => insertScenario.run(s.id, s.level, s.module || 'BUDGET', s.title, s.description, s.options, s.consequences));

console.log(`Seeded ${users.length} users and ${scenarios.length} scenarios.`);
console.log('\nTest credentials:');
users.forEach(u => console.log(`  ${u.role.padEnd(10)} ${u.email.padEnd(25)} ${u.password}`));
