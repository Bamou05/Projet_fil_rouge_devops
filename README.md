# Fil rouge DevOps — Application d'inscription, connexion et profil

Petite application web composée de trois couches :

| Couche   | Technologie                          |
|----------|--------------------------------------|
| Frontend | HTML, CSS, JavaScript (vanilla)      |
| Backend  | JavaScript (Node.js + Express)       |
| Base     | MySQL                                |

## Fonctionnalités
- Inscription (mot de passe haché avec bcrypt)
- Connexion (authentification par token JWT)
- Page profil protégée, avec modification des informations
- Route de santé `/api/health` (utile pour la suite du cours : Docker, CI/CD, monitoring)

## Structure
```
fil-rouge-devops/
├── backend/     # API Express + connexion MySQL
├── database/    # schema.sql
└── frontend/    # pages HTML, CSS, JS
```

## Installation

### 1. Base de données
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env     # puis édite .env avec tes identifiants MySQL
npm start
```

### 3. Utilisation
Ouvre http://localhost:3000 (le backend sert aussi le frontend).

## API

| Méthode | Route           | Auth | Description                     |
|---------|-----------------|------|---------------------------------|
| POST    | /api/register   | non  | Créer un compte                 |
| POST    | /api/login      | non  | Se connecter (renvoie un token) |
| GET     | /api/profile    | oui  | Lire son profil                 |
| PUT     | /api/profile    | oui  | Modifier son profil             |
| GET     | /api/health     | non  | État de l'API et de la BDD      |
