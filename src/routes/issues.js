const express = require('express');
const pool = require('../db/pool');
const { requireAuth } = require('../middleware/auth');
const { defaultStatusFor, isValidStatus } = require('../statusFlow');

const router = express.Router();
router.use(requireAuth);

// pomocnicze: sprawdza czy klient ma dostep do projektu
async function assertProjectAccess(req, projectId) {
  const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [projectId]);
  const project = rows[0];
  if (!project) return null;
  if (req.user.role === 'client' && project.client_id !== req.user.client_id) return null;
  return project;
}

router.get('/projects/:projectId/issues', async (req, res, next) => {
  try {
    const project = await assertProjectAccess(req, req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Projekt nie znaleziony lub brak dostepu.' });

    const [rows] = await pool.query(
      `SELECT i.*, u1.name AS assignee_name, u2.name AS reporter_name
       FROM issues i
       LEFT JOIN users u1 ON u1.id = i.assignee_id
       LEFT JOIN users u2 ON u2.id = i.reporter_id
       WHERE i.project_id = ?
       ORDER BY i.created_at DESC`,
      [req.params.projectId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/projects/:projectId/issues', async (req, res, next) => {
  try {
    const project = await assertProjectAccess(req, req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Projekt nie znaleziony lub brak dostepu.' });

    const { type, title, description, priority, assignee_id, visit_address, visit_lat, visit_lng, visit_date } = req.body;
    if (!type || !title) return res.status(400).json({ error: 'type i title sa wymagane.' });

    const status = defaultStatusFor(project.type);

    const [result] = await pool.query(
      `INSERT INTO issues (project_id, type, title, description, status, priority,
         assignee_id, reporter_id, visit_address, visit_lat, visit_lng, visit_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project.id, type, title, description || null, status, priority || 'medium',
        assignee_id || null, req.user.id,
        visit_address || null, visit_lat || null, visit_lng || null, visit_date || null,
      ]
    );
    res.status(201).json({ id: result.insertId, status });
  } catch (err) {
    next(err);
  }
});

router.get('/issues/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM issues WHERE id = ?', [req.params.id]);
    const issue = rows[0];
    if (!issue) return res.status(404).json({ error: 'Zadanie nie znalezione.' });

    const project = await assertProjectAccess(req, issue.project_id);
    if (!project) return res.status(403).json({ error: 'Brak dostepu do tego zadania.' });

    res.json(issue);
  } catch (err) {
    next(err);
  }
});

router.put('/issues/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM issues WHERE id = ?', [req.params.id]);
    const issue = rows[0];
    if (!issue) return res.status(404).json({ error: 'Zadanie nie znalezione.' });

    const project = await assertProjectAccess(req, issue.project_id);
    if (!project) return res.status(403).json({ error: 'Brak dostepu do tego zadania.' });

    const { status, assignee_id, priority, title, description } = req.body;

    if (status && !isValidStatus(project.type, status)) {
      return res.status(400).json({ error: `Status "${status}" nie jest dozwolony dla projektu typu ${project.type}.` });
    }

    const fields = { status, assignee_id, priority, title, description };
    const updates = [];
    const params = [];

    for (const [field, value] of Object.entries(fields)) {
      if (value === undefined) continue;
      if (value !== issue[field]) {
        updates.push(`${field} = ?`);
        params.push(value);
        await pool.query(
          'INSERT INTO activity_log (issue_id, user_id, field, old_value, new_value) VALUES (?, ?, ?, ?, ?)',
          [issue.id, req.user.id, field, String(issue[field] ?? ''), String(value ?? '')]
        );
      }
    }

    if (updates.length > 0) {
      params.push(req.params.id);
      await pool.query(`UPDATE issues SET ${updates.join(', ')} WHERE id = ?`, params);
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
