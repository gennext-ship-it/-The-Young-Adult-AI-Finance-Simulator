import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { calculateCompoundScore } from '../data/mountainData.js'

// Quest definitions — each maps to a real financial behaviour
export const QUESTS = [
  {
    id: 'q-budget-01',
    code: 'TYA001',
    title: 'SURVIVE THE MONTH',
    subtitle: 'Budget Quest — Level 1',
    description: 'Make 2 correct budget decisions without going into debt.',
    module: 'BUDGET',
    level: 1,
    xpReward: 150,
    badge: 'BUDGET_CADET',
    target: 2,
    financialSkill: 'Budgeting & Cash Flow',
    status: 'BOARDING',   // BOARDING | ON TIME | DELAYED | CANCELLED | LOCKED
  },
  {
    id: 'q-credit-01',
    code: 'TYA002',
    title: 'CREDIT TRAP ESCAPE',
    subtitle: 'Credit Quest — Level 1',
    description: 'Identify and avoid 2 high-interest credit traps.',
    module: 'CREDIT',
    level: 1,
    xpReward: 200,
    badge: 'DEBT_DODGER',
    target: 2,
    financialSkill: 'Credit & Interest Rates',
    status: 'ON TIME',
  },
  {
    id: 'q-scam-01',
    code: 'TYA003',
    title: 'SCAM DETECTOR',
    subtitle: 'Fraud Resilience — Level 2',
    description: 'Correctly identify 2 UPI/phishing scam attempts.',
    module: 'SCAM',
    level: 2,
    xpReward: 250,
    badge: 'FRAUD_SHIELD',
    target: 2,
    financialSkill: 'Digital Fraud Resilience',
    status: 'ON TIME',
  },
  {
    id: 'q-crypto-01',
    code: 'TYA004',
    title: 'CRYPTO BASICS',
    subtitle: 'Digital Assets — Level 2',
    description: 'Learn risk vs reward: decide when to hold, sell, or avoid crypto.',
    module: 'CRYPTO',
    level: 2,
    xpReward: 300,
    badge: 'CRYPTO_AWARE',
    target: 3,
    financialSkill: 'Crypto & Digital Currency',
    status: 'ON TIME',
  },
  {
    id: 'q-invest-01',
    code: 'TYA005',
    title: 'RISK RUNWAY',
    subtitle: 'Investing — Level 3',
    description: 'Allocate a ₹50,000 portfolio across 3 asset classes wisely.',
    module: 'INVEST',
    level: 3,
    xpReward: 400,
    badge: 'RISK_PILOT',
    target: 3,
    financialSkill: 'Investment & Risk Management',
    status: 'LOCKED',
  },
  {
    id: 'q-retire-01',
    code: 'TYA006',
    title: 'LONG HAUL FLIGHT',
    subtitle: 'Retirement — Level 3',
    description: 'Build a 30-year savings plan with compound interest.',
    module: 'RETIRE',
    level: 3,
    xpReward: 500,
    badge: 'HORIZON_PLANNER',
    target: 3,
    financialSkill: 'Retirement & Compound Growth',
    status: 'LOCKED',
  },
]

export const BADGES = {
  BUDGET_CADET:    { icon: '💰', label: 'Budget Cadet',    desc: 'Survived the month on a budget' },
  DEBT_DODGER:     { icon: '🛡', label: 'Debt Dodger',     desc: 'Escaped 2 credit traps' },
  FRAUD_SHIELD:    { icon: '🔒', label: 'Fraud Shield',    desc: 'Detected 2 scam attempts' },
  CRYPTO_AWARE:    { icon: '₿',  label: 'Crypto Aware',    desc: 'Understood crypto risk vs reward' },
  RISK_PILOT:      { icon: '✈', label: 'Risk Pilot',      desc: 'Allocated a balanced portfolio' },
  HORIZON_PLANNER: { icon: '🌅', label: 'Horizon Planner', desc: 'Built a 30-year savings plan' },
  STREAK_3:        { icon: '🔥', label: '3-Day Streak',    desc: 'Played 3 days in a row' },
  STREAK_7:        { icon: '⚡', label: 'Week Warrior',    desc: 'Played 7 days in a row' },
  FIRST_BLOOD:     { icon: '🎯', label: 'First Decision',  desc: 'Made your first financial decision' },
  // Mountain badges
  BASE_CAMPER:     { icon: '⛺', label: 'Base Camper',     desc: 'Completed Base Camp — Emergency Fund' },
  DEBT_CLIMBER:    { icon: '🧗', label: 'Debt Climber',    desc: 'Cleared Debt Ridge' },
  FIRST_INVESTOR:  { icon: '📈', label: 'First Investor',  desc: 'Reached Investment Plateau' },
  COMPOUND_MASTER: { icon: '💎', label: 'Compound Master', desc: 'Conquered Compound Peak' },
  SUMMIT_REACHED:  { icon: '🏔', label: 'Summit Reached',  desc: 'Reached the Financial Summit' },
  STORM_SURVIVOR:  { icon: '⛈', label: 'Storm Survivor',  desc: 'Survived a market crash event' },
  COIN_COLLECTOR:  { icon: '🪙', label: 'Coin Collector',  desc: 'Collected 100 Wisdom Coins' },
  COMBO_KING:      { icon: '⚡', label: 'Combo King',      desc: 'Hit a 5× combo in Finance Arena' },
  WORLD_TRAVELER:  { icon: '🌍', label: 'World Traveler',  desc: 'Won Finance Warzone and traveled the world' },
  RICH_WARRIOR:    { icon: '👑', label: 'Rich Warrior',    desc: 'Completed Finance Warzone with full armor' },
}

const XP_PER_LEVEL = 500

export const useGameStore = create(
  persist(
    (set, get) => ({
      xp: 0,
      streak: 0,
      lastPlayedDate: null,
      earnedBadges: [],
      questProgress: {},
      completedQuests: [],
      activeQuest: null,

      // ── Money Mountain state ──
      mountainCoins: 0,
      mountainLevel: 1,
      mountainAnswered: [],
      weatherSurvived: [],
      summitReached: false,
      compoundScore: 0,

      // ── Arena state ──
      arenaCoins: 0,
      arenaWins: 0,

      // ── Financial life state (persistent across quests) ──
      lifeSavings: 10000,
      debtBalance: 0,
      portfolioValue: 0,

      // ── Voice preference ──
      voiceAutoPlay: true,

      // ── Player profile (from onboarding) ──
      playerProfile: null,
      setProfile: (profile) => set({ playerProfile: profile }),

      addXP: (amount) => {
        set(s => ({ xp: s.xp + amount }))
      },

      getLevel: () => {
        const { xp } = get()
        return Math.floor(xp / XP_PER_LEVEL) + 1
      },

      getLevelProgress: () => {
        const { xp } = get()
        const inLevel = xp % XP_PER_LEVEL
        return Math.round((inLevel / XP_PER_LEVEL) * 100)
      },

      updateStreak: () => {
        const today = new Date().toDateString()
        const { lastPlayedDate, streak } = get()
        const yesterday = new Date(Date.now() - 86400000).toDateString()
        if (lastPlayedDate === today) return
        const newStreak = lastPlayedDate === yesterday ? streak + 1 : 1
        set({ streak: newStreak, lastPlayedDate: today })
        if (newStreak >= 7) get().awardBadge('STREAK_7')
        else if (newStreak >= 3) get().awardBadge('STREAK_3')
      },

      awardBadge: (badgeId) => {
        set(s => ({
          earnedBadges: s.earnedBadges.includes(badgeId)
            ? s.earnedBadges
            : [...s.earnedBadges, badgeId]
        }))
      },

      progressQuest: (questId) => {
        const quest = QUESTS.find(q => q.id === questId)
        if (!quest) return false
        const { questProgress, completedQuests } = get()
        if (completedQuests.includes(questId)) return false
        const current = (questProgress[questId] || 0) + 1
        set(s => ({ questProgress: { ...s.questProgress, [questId]: current } }))
        if (current >= quest.target) {
          set(s => ({ completedQuests: [...s.completedQuests, questId] }))
          get().addXP(quest.xpReward)
          get().awardBadge(quest.badge)
          return true // quest complete
        }
        return false
      },

      setActiveQuest: (questId) => set({ activeQuest: questId }),

      // ── Money Mountain actions ──
      earnCoins: (amount, questionId) => {
        set(s => {
          const answered = s.mountainAnswered.includes(questionId)
            ? s.mountainAnswered : [...s.mountainAnswered, questionId]
          const newCoins = s.mountainCoins + (answered.length > s.mountainAnswered.length ? amount : 0)
          const newScore = calculateCompoundScore(newCoins, s.mountainLevel, s.streak)
          const badges = [...s.earnedBadges]
          if (newCoins >= 100 && !badges.includes('COIN_COLLECTOR')) badges.push('COIN_COLLECTOR')
          return { mountainCoins: newCoins, mountainAnswered: answered, compoundScore: newScore, earnedBadges: badges }
        })
      },

      resolveWeather: (eventId, coinDelta) => {
        set(s => {
          if (s.weatherSurvived.includes(eventId)) return {}
          const newCoins = Math.max(0, s.mountainCoins + coinDelta)
          const newScore = calculateCompoundScore(newCoins, s.mountainLevel, s.streak)
          const badges = [...s.earnedBadges]
          if (coinDelta > 0 && !badges.includes('STORM_SURVIVOR')) badges.push('STORM_SURVIVOR')
          return { mountainCoins: newCoins, weatherSurvived: [...s.weatherSurvived, eventId], compoundScore: newScore, earnedBadges: badges }
        })
      },

      climbToLevel: (level) => {
        const badgeMap = { 1: 'BASE_CAMPER', 2: 'DEBT_CLIMBER', 3: 'FIRST_INVESTOR', 4: 'COMPOUND_MASTER', 5: 'SUMMIT_REACHED' }
        set(s => {
          const badges = [...s.earnedBadges]
          if (badgeMap[level] && !badges.includes(badgeMap[level])) badges.push(badgeMap[level])
          const xpBonus = level * 100
          return {
            mountainLevel: level,
            summitReached: level >= 5,
            xp: s.xp + xpBonus,
            earnedBadges: badges,
          }
        })
      },

      resetMountain: () => set({
        mountainCoins: 0, mountainLevel: 1, mountainAnswered: [],
        weatherSurvived: [], summitReached: false, compoundScore: 0,
      }),

      addArenaCoins: (amount) => set(s => ({ arenaCoins: s.arenaCoins + amount })),
      recordArenaWin: () => set(s => ({ arenaWins: s.arenaWins + 1 })),

      // ── Financial life state actions ──
      updateLifeSavings: (delta) => set(s => ({
        lifeSavings: Math.max(0, s.lifeSavings + delta),
        portfolioValue: delta > 0 ? s.portfolioValue + delta : s.portfolioValue,
      })),

      updateDebtBalance: (delta) => set(s => ({
        debtBalance: Math.max(0, s.debtBalance + delta),
      })),

      resetLifeState: () => set({
        lifeSavings: 10000,
        debtBalance: 0,
        portfolioValue: 0,
      }),

      setVoiceAutoPlay: (val) => set({ voiceAutoPlay: val }),
    }),
    { name: 'tya-game-state' }
  )
)
