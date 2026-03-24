const router = require('express').Router();
const db = require('../db');

// Get scenarios for a level, optionally filtered by module
router.get('/scenarios/:level', (req, res) => {
  const { module } = req.query;
  const scenarios = module
    ? db.prepare('SELECT * FROM scenarios WHERE level = ? AND module = ?').all(req.params.level, module)
    : db.prepare('SELECT * FROM scenarios WHERE level = ?').all(req.params.level);
  res.json(scenarios.map(s => ({ ...s, options: JSON.parse(s.options), consequences: JSON.parse(s.consequences) })));
});

// Submit a decision
router.post('/decide', (req, res) => {
  const { scenario_id, decision } = req.body;
  const scenario = db.prepare('SELECT * FROM scenarios WHERE id = ?').get(scenario_id);
  if (!scenario) return res.status(404).json({ error: 'Scenario not found' });

  const consequences = JSON.parse(scenario.consequences);
  const outcome = consequences[decision] || consequences['default'] || { message: 'Decision recorded.', savings_delta: 0 };

  const { v4: uuidv4 } = require('uuid');
  db.prepare('INSERT INTO behaviours (id, user_id, scenario_id, decision, outcome, savings_delta) VALUES (?, ?, ?, ?, ?, ?)')
    .run(uuidv4(), 'guest', scenario_id, decision, outcome.message, outcome.savings_delta || 0);

  res.json({ outcome, debrief: outcome.debrief || 'Keep practising to build better financial habits.' });
});

module.exports = router;
