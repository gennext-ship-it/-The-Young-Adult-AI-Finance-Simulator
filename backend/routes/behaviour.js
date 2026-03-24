const router = require('express').Router();
const db = require('../db');

router.get('/history', (req, res) => {
  const history = db.prepare('SELECT * FROM behaviours ORDER BY created_at DESC LIMIT 50').all();
  res.json(history);
});

router.get('/stats', (req, res) => {
  const stats = db.prepare(`
    SELECT 
      COUNT(*) as total_decisions,
      SUM(savings_delta) as total_savings_delta,
      AVG(savings_delta) as avg_savings_delta
    FROM behaviours
  `).get();
  res.json(stats);
});

module.exports = router;
