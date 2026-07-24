const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Podaj email i haslo.' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? AND active = TRUE LIMIT 1',
      [email]
    );
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Nieprawidlowy email lub haslo.' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Nieprawidlowy email lub haslo.' });

    const token = jwt.sign(
      { id: user.id, role: user.role, client_id: user.client_id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, client_id: user.client_id },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, client_id FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Uzytkownik nie istnieje.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// logout jest bezstanowy po stronie serwera (JWT) - token po prostu usuwany po stronie klienta
router.post('/logout', requireAuth, (req, res) => {
  res.json({ ok: true });
});

module.exports = router;
