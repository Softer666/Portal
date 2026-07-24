const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Brak tokenu autoryzacji.' });
  }

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, role, client_id }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token nieprawidlowy lub wygasl.' });
  }
}

// przepusc tylko wskazane role, np. requireRole('admin', 'employee')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Brak uprawnien do tej operacji.' });
    }
    next();
  };
}

// blokuje dostep klienta do cudzych danych (porownuje client_id z zasobu)
function scopeToOwnClient(getResourceClientId) {
  return async (req, res, next) => {
    if (req.user.role !== 'client') return next();
    try {
      const resourceClientId = await getResourceClientId(req);
      if (resourceClientId !== req.user.client_id) {
        return res.status(403).json({ error: 'Brak dostepu do tego zasobu.' });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { requireAuth, requireRole, scopeToOwnClient };
