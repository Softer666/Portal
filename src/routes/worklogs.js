const express = require('express');
const pool = require('../db/pool');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// zwraca aktywny (dzialajacy) timer zalogowanego uzytkownika, jesli istnieje
router.get('/users/me/active-timer', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT w.*, i.title AS issue_title, i.project_id
       FROM worklogs w
       JOIN issues i ON i.id = w.issue_id
       WHERE w.user_id = ? AND w.ended_at IS NULL
       LIMIT 1`,
      [req.user.id]
    );
    res.json(rows[0] || null);
  } catch (err) {
    next(err);
  }
});

// startuje timer na danym zadaniu; 409 jesli user ma juz inny timer aktywny
router.post('/issues/:id/timer/start', async (req, res, next) => {
  try {
    const [active] = await pool.query(
      `SELECT w.*, i.title AS issue_title FROM worklogs w
       JOIN issues i ON i.id = w.issue_id
       WHERE w.user_id = ? AND w.ended_at IS NULL LIMIT 1`,
      [req.user.id]
    );

    if (active[0]) {
      return res.status(409).json({
        error: 'Masz juz aktywny timer na innym zadaniu.',
        active_worklog: active[0],
      });
    }

    const [issueRows] = await pool.query('SELECT id FROM issues WHERE id = ?', [req.params.id]);
    if (!issueRows[0]) return res.status(404).json({ error: 'Zadanie nie znalezione.' });

    const [result] = await pool.query(
      'INSERT INTO worklogs (issue_id, user_id, started_at, source) VALUES (?, ?, NOW(), "timer")',
      [req.params.id, req.user.id]
    );
    res.status(201).json({ id: result.insertId, started_at: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
});

// zatrzymuje dzialajacy timer po id worklogu i liczy czas trwania
router.post('/worklogs/:id/timer/stop', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM worklogs WHERE id = ?', [req.params.id]);
    const worklog = rows[0];
    if (!worklog) return res.status(404).json({ error: 'Worklog nie znaleziony.' });
    if (worklog.user_id !== req.user.id) return res.status(403).json({ error: 'To nie Twoj timer.' });
    if (worklog.ended_at) return res.status(400).json({ error: 'Ten timer jest juz zatrzymany.' });

    await pool.query(
      `UPDATE worklogs
       SET ended_at = NOW(),
           duration_minutes = TIMESTAMPDIFF(MINUTE, started_at, NOW())
       WHERE id = ?`,
      [req.params.id]
    );

    const [updated] = await pool.query('SELECT * FROM worklogs WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
});

// reczny wpis czasu (bez timera)
router.post('/issues/:id/worklogs', async (req, res, next) => {
  try {
    const { minutes, note, started_at } = req.body;
    if (!minutes || minutes <= 0) return res.status(400).json({ error: 'Podaj liczbe minut wieksza od 0.' });

    const start = started_at ? new Date(started_at) : new Date();
    const end = new Date(start.getTime() + minutes * 60000);

    const [result] = await pool.query(
      `INSERT INTO worklogs (issue_id, user_id, started_at, ended_at, duration_minutes, note, source)
       VALUES (?, ?, ?, ?, ?, ?, 'manual')`,
      [req.params.id, req.user.id, start, end, minutes, note || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    next(err);
  }
});

router.get('/issues/:id/worklogs', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT w.*, u.name AS user_name FROM worklogs w
       JOIN users u ON u.id = w.user_id
       WHERE w.issue_id = ? ORDER BY w.started_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// suma czasu zalogowanego na projekcie vs jego budzet
router.get('/projects/:id/worklogs/summary', async (req, res, next) => {
  try {
    const [[project]] = await pool.query('SELECT budget_minutes FROM projects WHERE id = ?', [req.params.id]);
    if (!project) return res.status(404).json({ error: 'Projekt nie znaleziony.' });

    const [[sum]] = await pool.query(
      `SELECT COALESCE(SUM(w.duration_minutes), 0) AS total_minutes
       FROM worklogs w JOIN issues i ON i.id = w.issue_id
       WHERE i.project_id = ? AND w.ended_at IS NOT NULL`,
      [req.params.id]
    );

    res.json({
      total_minutes: sum.total_minutes,
      budget_minutes: project.budget_minutes,
      remaining_minutes: project.budget_minutes != null ? project.budget_minutes - sum.total_minutes : null,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
