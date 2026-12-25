require('dotenv').config();
const path = require('path');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET manquant : crée le fichier backend/.env (voir .env.example)');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

app.use(express.json());

// Le backend sert aussi le frontend (pas de problème de CORS)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- Utilitaires ----------
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(row) {
  // On ne renvoie JAMAIS le hash du mot de passe
  return {
    id: row.id,
    prenom: row.prenom,
    nom: row.nom,
    email: row.email,
    telephone: row.telephone,
    bio: row.bio,
    created_at: row.created_at,
  };
}

// Middleware : vérifie le token JWT envoyé dans l'en-tête Authorization
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Non authentifié' });
  try {
    req.userId = jwt.verify(token, JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ message: 'Session expirée ou invalide' });
  }
}

// ---------- Routes ----------

// Santé de l'API (utile plus tard pour Docker / CI / monitoring)
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'up' });
  } catch (err) {
    console.error('Healthcheck :', err.code, err.message);
    res.status(500).json({ status: 'error', database: 'down' });
  }
});

// Inscription
app.post('/api/register', async (req, res) => {
  try {
    const { prenom, nom, email, password } = req.body;

    if (!prenom || !nom || !email || !password) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Email invalide' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères' });
    }

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (prenom, nom, email, password_hash) VALUES (?, ?, ?, ?)',
      [prenom.trim(), nom.trim(), email.trim().toLowerCase(), hash]
    );
    res.status(201).json({ message: 'Compte créé avec succès' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Connexion
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [
      email.trim().toLowerCase(),
    ]);
    const user = rows[0];

    // Même message dans les deux cas : on ne révèle pas si l'email existe
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Lire son profil
app.get('/api/profile', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.userId]);
    if (!rows[0]) return res.status(404).json({ message: 'Utilisateur introuvable' });
    res.json(publicUser(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Modifier son profil
app.put('/api/profile', auth, async (req, res) => {
  try {
    const { prenom, nom, email, telephone, bio } = req.body;

    if (!prenom || !nom || !email) {
      return res.status(400).json({ message: 'Prénom, nom et email sont obligatoires' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Email invalide' });
    }

    await pool.query(
      'UPDATE users SET prenom = ?, nom = ?, email = ?, telephone = ?, bio = ? WHERE id = ?',
      [
        prenom.trim(),
        nom.trim(),
        email.trim().toLowerCase(),
        telephone ? telephone.trim() : null,
        bio ? bio.trim() : null,
        req.userId,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.userId]);
    res.json({ message: 'Profil mis à jour', user: publicUser(rows[0]) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
