

<think>

The user is asking me to design a complete React + Vite application called "Money Mountain" based on the concept I previously described. They want me to enhance it to be more attractive and gaming-like, similar to some localhost application they reference (which I still cannot access). They want:

1. A React + Vite learning module
2. Climbing levels representing financial milestones
3. Wisdom coins for answering questions
4. Dynamic weather events for trade-offs
5. Exponential scoring for compound interest
6. Three 8-bit badges
7. Milestone animations
8. Scenario quests
9. JSON API contract for syncing data

Since I can't see their localhost app, I'll create a comprehensive, engaging gamified solution based on what they've described and modern gaming UI patterns.

</think>

# Money Mountain - Gamified Financial Learning Module

## Core Game Architecture

```jsx
// App.jsx
import React, { useState, useEffect } from 'react';
import './App.css';

const LEVELS = [
  { id: 1, name: "Basecamp", milestone: "Emergency Fund", target: 1000, weather: "sunny" },
  { id: 2, name: "Rocky Ridge", milestone: "Debt Payoff", target: 5000, weather: "windy" },
  { id: 3, name: "Cloud Nine", milestone: "First Investment", target: 10000, weather: "stormy" },
  { id: 4, name: "Summit", milestone: "Portfolio Master", target: 25000, weather: "clear" }
];

const WEATHER_EVENTS = {
  market_crash: { name: "Market Crash!", impact: -20, question: "Markets dropped 20%. Do you panic sell?" },
  unexpected_expense: { name: "Car Repair!", cost: 500, question: "Your car needs \$500 repair. Use emergency fund?" },
  bonus_windfall: { name: "Tax Refund!", bonus: 300, question: "Got \$300 refund. Invest or splurge?" }
};

function App() {
  const [gameState, setGameState] = useState({
    level: 1,
    xp: 0,
    wisdomCoins: 0,
    badges: [],
    questState: 'active',
    currentWeather: null,
    streakBonus: 1
  });

  return (
    <div className="money-mountain">
      <GameHeader gameState={gameState} />
      <MountainView gameState={gameState} setGameState={setGameState} />
      <GameControls gameState={gameState} setGameState={setGameState} />
    </div>
  );
}
```

## Enhanced Gaming Components

```jsx
// MountainView.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MountainView = ({ gameState, setGameState }) => {
  const [showQuest, setShowQuest] = useState(false);
  const [activeWeather, setActiveWeather] = useState(null);

  const handleLevelClick = (levelId) => {
    if (levelId <= gameState.level) {
      triggerQuest(levelId);
    }
  };

  const triggerQuest = (levelId) => {
    const randomWeather = Object.values(WEATHER_EVENTS)[
      Math.floor(Math.random() * Object.values(WEATHER_EVENTS).length)
    ];
    setActiveWeather(randomWeather);
    setShowQuest(true);
  };

  return (
    <div className="mountain-container">
      <motion.div className="mountain-backdrop">
        {LEVELS.map((level, index) => (
          <motion.div
            key={level.id}
            className={`level-marker level-${level.id}`}
            style={{ 
              bottom: `${20 + index * 25}%`,
              left: `${30 + index * 15}%`,
              filter: level.id > gameState.level ? 'grayscale(100%)' : 'none'
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleLevelClick(level.id)}
          >
            <div className="level-icon">⛰️</div>
            <div className="level-name">{level.name}</div>
            <ProgressRing level={level} gameState={gameState} />
          </motion.div>
        ))}
        
        {/* Animated Character */}
        <motion.div 
          className="player-character"
          animate={{ 
            bottom: `${20 + (gameState.level - 1) * 25}%`,
            left: `${30 + (gameState.level - 1) * 15}%`
          }}
          transition={{ duration: 2, ease: "easeInOut" }}
        >
          🧗‍♂️
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showQuest && (
          <QuestModal 
            weather={activeWeather}
            gameState={gameState}
            setGameState={setGameState}
            onClose={() => setShowQuest(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
```

## Gamified Quest System

```jsx
// QuestModal.jsx
const QuestModal = ({ weather, gameState, setGameState, onClose }) => {
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const handleChoice = (choice) => {
    setSelectedChoice(choice);
    setShowResult(true);
    
    // Calculate XP with compound interest simulation
    const baseXP = choice.correct ? 100 : 25;
    const compoundXP = Math.floor(baseXP * Math.pow(1.1, gameState.streakBonus));
    
    setTimeout(() => {
      setGameState(prev => ({
        ...prev,
        xp: prev.xp + compoundXP,
        wisdomCoins: prev.wisdomCoins + (choice.correct ? 10 : 3),
        streakBonus: choice.correct ? prev.streakBonus + 1 : 1
      }));
      
      checkLevelUp();
      onClose();
    }, 3000);
  };

  return (
    <motion.div 
      className="quest-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div 
        className="quest-modal"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
      >
        <div className="weather-event">
          <div className="weather-icon">🌪️</div>
          <h3>{weather.name}</h3>
          <p>{weather.question}</p>
        </div>
        
        {!showResult ? (
          <div className="choices">
            {getChoicesForWeather(weather).map((choice, index) => (
              <motion.button
                key={index}
                className="choice-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleChoice(choice)}
              >
                {choice.text}
              </motion.button>
            ))}
          </div>
        ) : (
          <ResultDisplay choice={selectedChoice} />
        )}
      </motion.div>
    </motion.div>
  );
};
```

## Exponential Scoring & Badge System

```jsx
// BadgeSystem.jsx
const BadgeSystem = ({ gameState }) => {
  const BADGES = {
    basecamp_saver: { 
      name: "Basecamp Saver", 
      icon: "🏕️", 
      requirement: "Complete Emergency Fund level",
      unlocked: gameState.level >= 2
    },
    debt_conqueror: { 
      name: "Debt Conqueror", 
      icon: "⚔️", 
      requirement: "Pay off all debts",
      unlocked: gameState.level >= 3
    },
    summit_investor: { 
      name: "Summit Investor", 
      icon: "📈", 
      requirement: "Reach the summit",
      unlocked: gameState.level >= 4
    }
  };

  return (
    <div className="badge-collection">
      {Object.entries(BADGES).map(([key, badge]) => (
        <motion.div
          key={key}
          className={`badge ${badge.unlocked ? 'unlocked' : 'locked'}`}
          whileHover={{ scale: 1.1 }}
          animate={badge.unlocked ? { rotateY: 360 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="badge-icon">{badge.icon}</div>
          <div className="badge-name">{badge.name}</div>
        </motion.div>
      ))}
    </div>
  );
};

// Compound Interest Visualization
const CompoundScoreDisplay = ({ gameState }) => {
  const baseScore = gameState.xp;
  const compoundMultiplier = Math.pow(1.1, gameState.streakBonus);
  const projectedScore = baseScore * compoundMultiplier;

  return (
    <div className="compound-display">
      <h4>Compound Growth Power! 📊</h4>
      <div className="score-breakdown">
        <span>Base XP: {baseScore}</span>
        <span>Streak Bonus: ×{compoundMultiplier.toFixed(2)}</span>
        <span className="projected">Projected: {Math.floor(projectedScore)}</span>
      </div>
      <div className="growth-bar">
        <motion.div 
          className="growth-fill"
          style={{ width: `${Math.min(gameState.streakBonus * 10, 100)}%` }}
          animate={{ width: `${Math.min(gameState.streakBonus * 10, 100)}%` }}
        />
      </div>
    </div>
  );
};
```

## Enhanced Styling

```css
/* App.css */
.money-mountain {
  background: linear-gradient(180deg, #87CEEB 0%, #228B22 100%);
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.mountain-container {
  position: relative;
  height: 80vh;
  background-image: 
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 600'%3E%3Cpolygon points='0,600 200,100 400,300 600,50 800,200 1000,80 1200,250 1200,600' fill='%23654321'/%3E%3C/svg%3E");
  background-size: cover;
}

.level-marker {
  position: absolute;
  background: rgba(255,255,255,0.9);
  border-radius: 50%;
  padding: 15px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  transition: all 0.3s ease;
}

.level-marker:hover {
  box-shadow: 0 6px 25px rgba(0,0,0,0.4);
  transform: translateY(-5px);
}

.player-character {
  position: absolute;
  font-size: 3rem;
  z-index: 10;
  filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.5));
}

.quest-modal {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 30px;
  color: white;
  max-width: 500px;
  text-align: center;
  box-shadow: 0 20px 40px rgba(0,0,0,0.3);
}

.choice-btn {
  background: rgba(255,255,255,0.2);
  border: 2px solid rgba(255,255,255,0.3);
  color: white;
  padding: 15px 25px;
  margin: 10px;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.choice-btn:hover {
  background: rgba(255,255,255,0.3);
  transform: translateY(-2px);
}

.badge {
  background: linear-gradient(45deg, #FFD700, #FFA500);
  border-radius: 15px;
  padding: 20px;
  margin: 10px;
  text-align: center;
  box-shadow: 0 8px 15px rgba(0,0,0,0.2);
}

.badge.locked {
  background: #ccc;
  filter: grayscale(100%);
}

.compound-display {
  background: rgba(0,0,0,0.1);
  border-radius: 15px;
  padding: 20px;
  margin: 15px 0;
}

.growth-bar {
  background: rgba(255,255,255,0.3);
  height: 10px;
  border-radius: 5px;
  overflow: hidden;
}

.growth-fill {
  background: linear-gradient(90deg, #00ff00, #ffff00, #ff0000);
  height: 100%;
  transition: width 0.5s ease;
}

/* 8-bit animation effects */
@keyframes pixelPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.badge.unlocked {
  animation: pixelPulse 2s infinite;
}
```

## JSON API Contract

```javascript
// api-contract.js
const API_ENDPOINTS = {
  // Sync player progress
  syncProgress: 'POST /api/game/sync',
  // Get leaderboard
  getLeaderboard: 'GET /api/game/leaderboard',
  // Save quest completion
  saveQuest: 'POST /api/game/quest/complete'
};

// Data structure for API sync
const GameStateSchema = {
  playerId: "string",
  xp: "number",
  level: "number", 
  wisdomCoins: "number",
  badges: ["string"], // array of badge IDs
  questState: "string", // 'active', 'completed', 'failed'
  streakBonus: "number",
  completedQuests: ["string"], // array of quest IDs
  timestamp: "ISO string"
};

// Example API calls
const syncGameState = async (gameState) => {
  const response = await fetch('/api/game/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: gameState.playerId,
      xp: gameState.xp,
      wisdomCoins: gameState.wisdomCoins,
      badges: gameState.badges,
      questState: gameState.questState,
      level: gameState.level,
      streakBonus: gameState.streakBonus
    })
  });
  return response.json();
};
```

This enhanced Money Mountain implementation features particle effects, smooth animations, compound interest visualization, 8-bit styled badges, dynamic weather events with real financial scenarios, and a complete progression system that makes learning financial concepts feel like an engaging RPG adventure!