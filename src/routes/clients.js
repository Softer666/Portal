const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('admin', 'employee'));

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM clients ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireRole('admin'), async (req, res, next) => {
  try {
    const { name, nip, contact_email, contact_phone, notes } = req.body;
    if (!name) return res.status(400).json({ error: 'Nazwa klienta jest wymagana.' });

    const [result] = await pool.query(
      'INSERT INTO clients (name, nip, contact_email, contact_phone, notes) VALUES (?, ?, ?, ?, ?)',
      [name, nip || null, contact_email || null, contact_phone || null, notes || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM clients WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Klient nie znaleziony.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const { name, nip, contact_email, contact_phone, notes } = req.body;
    await pool.query(
      'UPDATE clients SET name=?, nip=?, contact_email=?, contact_phone=?, notes=? WHERE id=?',
      [name, nip, contact_email, contact_phone, notes, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
