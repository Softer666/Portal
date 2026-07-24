const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const clientsRoutes = require('./routes/clients');
const projectsRoutes = require('./routes/projects');
const issuesRoutes = require('./routes/issues');
const worklogsRoutes = require('./routes/worklogs');

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGINS || '').split(',').map((s) => s.trim());
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/projects', projectsRoutes);
// issues i worklogs maja wlasne prefiksy /projects/:id/issues oraz /issues/:id wiec montujemy pod /api
app.use('/api', issuesRoutes);
app.use('/api', worklogsRoutes);

// centralny handler bledow
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Wystapil blad serwera.' });
});

module.exports = app;
