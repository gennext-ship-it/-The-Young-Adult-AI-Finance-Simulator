// Money Mountain — level definitions, questions, and weather events
// Each level = a financial milestone. Questions earn Wisdom Coins.
// Weather events = market/life shocks that test decision-making.

export const MOUNTAIN_LEVELS = [
  {
    id: 1,
    altitude: 1000,
    name: 'BASE CAMP',
    milestone: 'Emergency Fund',
    icon: '⛺',
    color: '#4a9a6a',
    description: 'Build your financial foundation. 3 months of expenses saved.',
    coinsToUnlock: 0,
    financialConcept: 'An emergency fund prevents debt when life surprises you.',
    questions: [
      {
        id: 'q1-1',
        text: 'How many months of expenses should an emergency fund cover?',
        options: ['1 month', '3–6 months', '12 months', 'No need for one'],
        correct: 1,
        explanation: '3–6 months is the standard. It covers job loss, medical bills, or major repairs without touching investments or taking debt.',
        coins: 10,
      },
      {
        id: 'q1-2',
        text: 'Where should you keep your emergency fund?',
        options: ['Stock market', 'Crypto wallet', 'High-yield savings or liquid FD', 'Under the mattress'],
        correct: 2,
        explanation: 'Emergency funds need to be liquid (accessible in 24–48 hours) and stable. A liquid FD or high-yield savings account is ideal.',
        coins: 10,
      },
      {
        id: 'q1-3',
        text: 'You have ₹10,000 saved. Your monthly expenses are ₹15,000. What is your emergency fund status?',
        options: ['Fully funded', 'Partially funded — need ₹35,000 more', 'Overfunded', 'Emergency funds are not needed'],
        correct: 1,
        explanation: '3 months × ₹15,000 = ₹45,000 target. You have ₹10,000, so you need ₹35,000 more. Keep saving before investing.',
        coins: 15,
      },
    ],
  },
  {
    id: 2,
    altitude: 2500,
    name: 'DEBT RIDGE',
    milestone: 'Debt Payoff',
    icon: '🏔',
    color: '#6a7a9a',
    description: 'Clear high-interest debt. Every rupee of debt costs you future wealth.',
    coinsToUnlock: 30,
    financialConcept: 'High-interest debt (credit cards, personal loans) destroys wealth faster than investments build it.',
    questions: [
      {
        id: 'q2-1',
        text: 'You have ₹50,000 in credit card debt at 36% p.a. and ₹50,000 in a savings account at 6% p.a. What should you do?',
        options: [
          'Keep savings, pay minimum on card',
          'Pay off the credit card immediately — net gain is 30% p.a.',
          'Invest the savings in stocks',
          'Take another loan to pay the card',
        ],
        correct: 1,
        explanation: 'Paying 36% interest while earning 6% is a net loss of 30% p.a. Paying off high-interest debt is the highest guaranteed return you can get.',
        coins: 20,
      },
      {
        id: 'q2-2',
        text: 'What is the "debt avalanche" method?',
        options: [
          'Pay off the smallest debt first for motivation',
          'Pay off the highest interest rate debt first to minimise total interest',
          'Pay all debts equally each month',
          'Ignore debt and invest instead',
        ],
        correct: 1,
        explanation: 'Debt avalanche = highest interest first. Mathematically optimal — saves the most money. Debt snowball (smallest first) is better for motivation but costs more in interest.',
        coins: 20,
      },
      {
        id: 'q2-3',
        text: 'A personal loan at 14% p.a. vs a mutual fund expected to return 12% p.a. What is the smarter move?',
        options: [
          'Invest in the mutual fund — higher potential',
          'Pay off the loan first — guaranteed 14% return',
          'Do both equally',
          'Take more loans to invest more',
        ],
        correct: 1,
        explanation: 'Paying off a 14% loan is a guaranteed 14% return. Mutual fund returns are uncertain. Always compare guaranteed debt cost vs expected investment return.',
        coins: 20,
      },
    ],
  },
  {
    id: 3,
    altitude: 4200,
    name: 'INVESTMENT PLATEAU',
    milestone: 'First Investment',
    icon: '🗻',
    color: '#7a6a9a',
    description: 'Put money to work. Start your investment journey with SIPs and index funds.',
    coinsToUnlock: 80,
    financialConcept: 'Investing early beats investing more. Time in market > timing the market.',
    questions: [
      {
        id: 'q3-1',
        text: 'Priya invests ₹5,000/month from age 25. Rahul invests ₹10,000/month from age 35. Both earn 12% p.a. Who has more at 60?',
        options: [
          'Rahul — he invests more per month',
          'Priya — she started 10 years earlier (compound interest)',
          'They end up equal',
          'Depends on the market',
        ],
        correct: 1,
        explanation: 'Priya: ~₹3.2 crore. Rahul: ~₹1.9 crore. Starting 10 years earlier with half the amount wins. This is the power of compound interest — time is the most valuable input.',
        coins: 25,
      },
      {
        id: 'q3-2',
        text: 'What is a SIP (Systematic Investment Plan)?',
        options: [
          'A government savings scheme',
          'Investing a fixed amount regularly in mutual funds, regardless of market level',
          'A type of fixed deposit',
          'A stock trading strategy',
        ],
        correct: 1,
        explanation: 'SIP = investing a fixed amount (e.g., ₹1,000/month) in a mutual fund automatically. It averages your purchase cost over time (rupee cost averaging) and removes the need to time the market.',
        coins: 20,
      },
      {
        id: 'q3-3',
        text: 'What does "diversification" mean in investing?',
        options: [
          'Putting all money in the best-performing asset',
          'Spreading investments across different asset classes to reduce risk',
          'Changing investments every month',
          'Only investing in government bonds',
        ],
        correct: 1,
        explanation: 'Diversification = not putting all eggs in one basket. Spreading across equity, debt, gold, and real estate reduces the impact of any single asset crashing.',
        coins: 20,
      },
    ],
  },
  {
    id: 4,
    altitude: 6000,
    name: 'COMPOUND PEAK',
    milestone: 'Wealth Building',
    icon: '🏔',
    color: '#9a8a4a',
    description: 'Harness compound interest. Watch your money grow exponentially.',
    coinsToUnlock: 150,
    financialConcept: 'Compound interest is the 8th wonder of the world. It earns returns on returns.',
    questions: [
      {
        id: 'q4-1',
        text: '₹1,00,000 invested at 12% p.a. for 30 years becomes approximately:',
        options: ['₹3,00,000', '₹10,00,000', '₹29,96,000', '₹1,20,000'],
        correct: 2,
        explanation: '₹1 lakh × (1.12)^30 ≈ ₹29.96 lakh. That is 30x growth. This is compound interest — you earn returns on your returns. The longer you wait, the more dramatic the effect.',
        coins: 30,
      },
      {
        id: 'q4-2',
        text: 'What is the "Rule of 72"?',
        options: [
          'Save 72% of your income',
          'Divide 72 by your interest rate to find how many years to double your money',
          'Invest for at least 72 months',
          'Keep 72% in equity',
        ],
        correct: 1,
        explanation: 'Rule of 72: 72 ÷ interest rate = years to double. At 12% p.a., money doubles every 6 years. At 6%, every 12 years. Simple mental math for compound growth.',
        coins: 25,
      },
      {
        id: 'q4-3',
        text: 'Why does starting to invest at 22 vs 32 make such a large difference?',
        options: [
          'It does not — the amount invested matters more',
          'Each extra year of compounding multiplies the entire future value',
          'Tax benefits are better when young',
          'Markets perform better for young investors',
        ],
        correct: 1,
        explanation: 'At 12% p.a., ₹1 lakh at age 22 becomes ₹93 lakh by 60. The same ₹1 lakh at 32 becomes ₹30 lakh. 10 extra years of compounding = 3x more wealth. Time is irreplaceable.',
        coins: 30,
      },
    ],
  },
  {
    id: 5,
    altitude: 8848,
    name: 'THE SUMMIT',
    milestone: 'Financial Freedom',
    icon: '🏔',
    color: '#f5c518',
    description: 'You have reached the summit. Advanced investing tools unlocked.',
    coinsToUnlock: 250,
    financialConcept: 'Financial freedom = passive income ≥ expenses. The summit is just the beginning.',
    questions: [
      {
        id: 'q5-1',
        text: 'What is the "4% rule" for retirement?',
        options: [
          'Save 4% of your income',
          'Withdraw 4% of your portfolio per year — it should last 30+ years',
          'Invest only in 4% return instruments',
          'Retire when you have 4 years of savings',
        ],
        correct: 1,
        explanation: 'The 4% rule: if you withdraw 4% of your portfolio annually, it should last 30+ years (based on historical market returns). To retire on ₹5 lakh/year, you need ₹1.25 crore invested.',
        coins: 40,
      },
      {
        id: 'q5-2',
        text: 'What is "FIRE" (Financial Independence, Retire Early)?',
        options: [
          'A risky investment strategy',
          'Aggressively saving 50–70% of income to retire decades early',
          'A government retirement scheme',
          'Investing only in high-growth stocks',
        ],
        correct: 1,
        explanation: 'FIRE = save and invest aggressively (50–70% of income) to build a portfolio large enough to live off returns. Many achieve this by 40–45. It requires extreme frugality and high income.',
        coins: 35,
      },
      {
        id: 'q5-3',
        text: 'What is "passive income"?',
        options: [
          'Income from a part-time job',
          'Money earned with minimal ongoing effort — dividends, rent, royalties, interest',
          'Income saved in a bank',
          'Government pension',
        ],
        correct: 1,
        explanation: 'Passive income = money working for you. Sources: dividend stocks, rental property, bonds, REITs, royalties. Financial freedom is achieved when passive income covers all expenses.',
        coins: 35,
      },
    ],
  },
]

// Weather events — random financial shocks that appear during the climb
// Each tests a specific financial decision-making skill
export const WEATHER_EVENTS = [
  {
    id: 'w-01',
    type: 'STORM',
    icon: '⛈',
    triggerCondition: 'low_accuracy',
    title: 'MARKET CRASH',
    description: 'The stock market dropped 30% overnight. Your SIP portfolio is down ₹15,000. What do you do?',
    options: [
      { text: 'Panic sell — cut losses now', outcome: 'bad',  coinDelta: -15, message: 'Selling in a crash locks in losses. Markets historically recover. Panic selling is the #1 wealth destroyer.' },
      { text: 'Do nothing — stay the course', outcome: 'good', coinDelta: +10, message: 'Correct. Long-term investors who held through every crash (2008, 2020) recovered and grew. Time in market beats timing the market.' },
      { text: 'Buy more — prices are on sale', outcome: 'great', coinDelta: +20, message: 'Excellent. Buying during crashes is how wealth is built. Warren Buffett: "Be greedy when others are fearful."' },
    ],
    financialLesson: 'Market volatility is normal. A 30% crash has happened multiple times. Patient investors always win.',
  },
  {
    id: 'w-02',
    type: 'BLIZZARD',
    icon: '🌨',
    triggerCondition: 'low_accuracy',
    title: 'UNEXPECTED MEDICAL BILL',
    description: 'You receive a ₹40,000 hospital bill. You have ₹50,000 emergency fund and ₹80,000 in investments. What do you do?',
    options: [
      { text: 'Use emergency fund — that is what it is for', outcome: 'great', coinDelta: +20, message: 'Perfect. Emergency funds exist for exactly this. Investments stay untouched and keep compounding.' },
      { text: 'Sell investments to pay the bill', outcome: 'bad',  coinDelta: -10, message: 'Selling investments for emergencies disrupts compounding and may trigger taxes. This is why emergency funds exist.' },
      { text: 'Take a personal loan at 18% p.a.', outcome: 'bad',  coinDelta: -15, message: 'Expensive. 18% interest on ₹40,000 = ₹7,200/year. Your emergency fund was right there.' },
    ],
    financialLesson: 'Emergency funds are not optional. They protect your investments from life\'s surprises.',
  },
  {
    id: 'w-03',
    type: 'FOG',
    icon: '🌫',
    triggerCondition: 'medium_accuracy',
    title: 'INFLATION SURGE',
    description: 'Inflation hits 8%. Your savings account earns 4%. What is happening to your money\'s real value?',
    options: [
      { text: 'It is growing — 4% is positive', outcome: 'bad',  coinDelta: -10, message: 'Wrong. Real return = 4% − 8% = −4%. Your money is losing purchasing power even though the number grows.' },
      { text: 'It is shrinking in real terms — losing 4% purchasing power per year', outcome: 'great', coinDelta: +20, message: 'Correct. Inflation is the silent wealth destroyer. You must earn above inflation to grow real wealth.' },
      { text: 'Inflation does not affect savings accounts', outcome: 'bad',  coinDelta: -10, message: 'Inflation affects all money. ₹100 today buys less than ₹100 five years ago. Savings below inflation = guaranteed loss.' },
    ],
    financialLesson: 'Real return = nominal return − inflation. Always invest to beat inflation, not just earn positive returns.',
  },
  {
    id: 'w-04',
    type: 'HEATWAVE',
    icon: '🌡',
    triggerCondition: 'medium_accuracy',
    title: 'LIFESTYLE INFLATION',
    description: 'You got a ₹20,000 salary raise. Your friend says "upgrade your lifestyle — you earned it!" What is the smart move?',
    options: [
      { text: 'Spend the full raise on a better lifestyle', outcome: 'bad',  coinDelta: -10, message: 'Lifestyle inflation is the #1 reason high earners stay broke. Spending every raise prevents wealth building.' },
      { text: 'Save/invest 70%, spend 30% on lifestyle upgrade', outcome: 'great', coinDelta: +20, message: 'Smart. Enjoy some of the raise while accelerating wealth building. This is the balance that builds long-term freedom.' },
      { text: 'Save 100% — no lifestyle upgrade at all', outcome: 'good', coinDelta: +10, message: 'Disciplined, but unsustainable. Some lifestyle improvement is healthy. The key is not spending 100% of every raise.' },
    ],
    financialLesson: 'Lifestyle inflation is when spending rises with income. Avoid it by automating savings increases with every raise.',
  },
  {
    id: 'w-05',
    type: 'LIGHTNING',
    icon: '⚡',
    triggerCondition: 'low_accuracy',
    title: 'GET-RICH-QUICK SCHEME',
    description: 'A WhatsApp group promises 50% monthly returns on a "guaranteed" investment. Your friend already made ₹10,000. What do you do?',
    options: [
      { text: 'Invest ₹50,000 — your friend made money', outcome: 'bad',  coinDelta: -25, message: 'Classic Ponzi. Early investors are paid with new investor money. The scheme collapses and you lose everything. Your friend was bait.' },
      { text: 'Invest a small amount to test it', outcome: 'bad',  coinDelta: -15, message: 'Even small amounts are lost. And "testing" gives you false confidence to invest more. 50% monthly = 600% annual. Impossible legitimately.' },
      { text: 'Avoid it — 50% monthly is mathematically impossible legitimately', outcome: 'great', coinDelta: +25, message: 'Correct. Legitimate investments return 10–15% annually. 50% monthly is a Ponzi or fraud. If it sounds too good to be true, it is.' },
    ],
    financialLesson: 'If returns sound impossible, they are. Legitimate wealth building is slow and boring. Scams are exciting and fast — until they collapse.',
  },
  {
    id: 'w-06',
    type: 'SUNSHINE',
    icon: '☀',
    triggerCondition: 'high_accuracy',
    title: 'PERFORMANCE BONUS',
    description: 'Your employer recognised your financial discipline and awarded a performance bonus. Your emergency fund is fully funded. What do you do with the extra money?',
    options: [
      { text: 'Invest it in a SIP — let it compound', outcome: 'great', coinDelta: +25, message: 'Excellent. Investing windfalls is how wealth accelerates. Your future self will thank you.' },
      { text: 'Spend it on a well-deserved upgrade', outcome: 'good', coinDelta: +10, message: 'Reasonable. Enjoying some of a bonus is healthy. Just ensure your savings rate stays on track.' },
      { text: 'Keep it in savings — safety first', outcome: 'good', coinDelta: +15, message: 'Solid. Padding your emergency fund is always a good move before investing.' },
    ],
    financialLesson: 'Windfalls are wealth accelerators. Invest them before lifestyle inflation absorbs them.',
  },
  {
    id: 'w-07',
    type: 'RAINBOW',
    icon: '🌈',
    triggerCondition: 'high_accuracy',
    title: 'TAX REFUND',
    description: 'Your ITR was filed correctly and on time. A tax refund of ₹12,000 has been credited to your account. What is the smartest move?',
    options: [
      { text: 'Top up your emergency fund or invest in ELSS', outcome: 'great', coinDelta: +20, message: 'Perfect. Tax refunds are free money — put them to work immediately.' },
      { text: 'Spend it — it feels like found money', outcome: 'bad', coinDelta: -5, message: 'Tax refunds are your own money returned. Spending them is a missed compounding opportunity.' },
      { text: 'Pay off any outstanding EMI or credit card balance', outcome: 'great', coinDelta: +20, message: 'Smart. Eliminating high-interest debt with a windfall is one of the best financial moves.' },
    ],
    financialLesson: 'File your ITR on time every year. Refunds are your money — invest them, do not spend them.',
  },
]

// Compound interest scoring — score multiplies exponentially as you climb
// This teaches compound interest through the scoring mechanic itself
export function calculateCompoundScore(coins, level, streakDays) {
  const base = coins
  const levelMultiplier = Math.pow(1.15, level - 1)   // 15% bonus per level
  const streakBonus = Math.pow(1.05, Math.min(streakDays, 30)) // 5% per streak day, cap 30
  return Math.round(base * levelMultiplier * streakBonus)
}

// Summit reward — advanced investing tools unlocked at level 5
export const SUMMIT_TOOLS = [
  { id: 'compound-calc', icon: '📈', name: 'Compound Calculator', desc: 'See how ₹X grows over N years at R% return' },
  { id: 'sip-planner',   icon: '📅', name: 'SIP Goal Planner',    desc: 'Calculate monthly SIP needed to reach your goal' },
  { id: 'debt-payoff',   icon: '🎯', name: 'Debt Payoff Tracker', desc: 'Avalanche vs snowball — which saves more?' },
  { id: 'fire-calc',     icon: '🔥', name: 'FIRE Calculator',     desc: 'How much do you need to retire early?' },
]
