const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    let sql = `SELECT p.*, c.name AS client_name FROM projects p
                JOIN clients c ON c.id = p.client_id`;
    const params = [];

    if (req.user.role === 'client') {
      sql += ' WHERE p.client_id = ?';
      params.push(req.user.client_id);
    }
    sql += ' ORDER BY p.created_at DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireRole('admin', 'employee'), async (req, res, next) => {
  try {
    const { client_id, type, name, deadline, budget_minutes } = req.body;
    if (!client_id || !type || !name) {
      return res.status(400).json({ error: 'client_id, type i name sa wymagane.' });
    }

    const [result] = await pool.query(
      `INSERT INTO projects (client_id, type, name, owner_id, deadline, budget_minutes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [client_id, type, name, req.user.id, deadline || null, budget_minutes || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    const project = rows[0];
    if (!project) return res.status(404).json({ error: 'Projekt nie znaleziony.' });

    if (req.user.role === 'client' && project.client_id !== req.user.client_id) {
      return res.status(403).json({ error: 'Brak dostepu do tego projektu.' });
    }
    res.json(project);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireRole('admin', 'employee'), async (req, res, next) => {
  try {
    const { name, status, deadline, budget_minutes } = req.body;
    await pool.query(
      'UPDATE projects SET name=?, status=?, deadline=?, budget_minutes=? WHERE id=?',
      [name, status, deadline, budget_minutes, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
