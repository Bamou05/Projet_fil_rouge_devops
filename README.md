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

# projet_fil_rouge_devops

Fil rouge du cours DevOps (Master 1 Virtualisation et Cloud Computing, ISI).

Application web simple : **inscription**, **connexion** et **profil modifiable**. Elle tourne entièrement dans des conteneurs Docker, orchestrés par Docker Compose.

## Architecture

| Service    | Technologie                    | Rôle                                                        |
|------------|--------------------------------|-------------------------------------------------------------|
| `frontend` | Nginx + HTML/CSS/JS            | Sert les pages et transmet les appels `/api` au backend     |
| `backend`  | Node.js + Express              | API REST, authentification par token JWT                    |
| `db`       | MySQL 8.4                      | Stockage des utilisateurs (volume Docker `db_data`)         |

```
Navigateur ──► localhost:8080 ──► frontend (Nginx)
                                     ├─ pages statiques
                                     └─ /api/* ──► backend:3000 ──► db:3306
                                                                       │
                                                               volume db_data
```

Seul le port du frontend est accessible depuis la machine hôte. Le backend et la base ne sont joignables que par le réseau interne de Docker Compose.

Le détail du fonctionnement est dans [`docs/architecture.md`](docs/architecture.md).

## Prérequis

- [Git](https://git-scm.com/)
- [Docker](https://docs.docker.com/get-docker/) avec Docker Compose v2 (inclus dans Docker Desktop)

Vérification :

```bash
docker --version
docker compose version
```

Docker Desktop doit être **démarré** avant de lancer les commandes. Aucune autre installation (Node.js, MySQL) n'est nécessaire.

## Démarrage rapide

### 1. Cloner le dépôt

```bash
git clone https://github.com/Bamou05/Projet_fil_rouge_devops.git
cd Projet_fil_rouge_devops
```

### 2. Créer le fichier de configuration

```bash
# Linux / macOS / Git Bash
cp .env.example .env

# PowerShell
Copy-Item .env.example .env
```

Ouvrir `.env` et remplacer les trois valeurs `change_me_...` :

| Variable           | À faire                                                                 |
|--------------------|-------------------------------------------------------------------------|
| `DB_PASSWORD`      | Choisir un mot de passe pour l'utilisateur de l'application             |
| `DB_ROOT_PASSWORD` | Choisir un mot de passe pour l'administrateur MySQL                     |
| `JWT_SECRET`       | Générer une longue chaîne aléatoire (commande ci-dessous)               |

Utiliser uniquement des lettres, chiffres, `-` et `_` dans les mots de passe : certains caractères spéciaux (`$`, `#`) sont mal interprétés par Docker Compose.

Générer le `JWT_SECRET` (nécessite seulement Docker) :

```bash
docker run --rm node:22-alpine node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Lancer l'application

```bash
docker compose up --build
```

Le premier lancement télécharge les images et initialise la base : compter quelques minutes. L'application est prête quand les trois services sont démarrés.

### 4. Ouvrir l'application

http://localhost:8080

## Arrêt

```bash
docker compose down        # arrête et supprime les conteneurs, CONSERVE les données
docker compose down -v     # supprime aussi le volume : toutes les données sont perdues
```

Pour lancer en arrière-plan : `docker compose up --build -d`. Pour suivre les logs : `docker compose logs -f`.

## Configuration

Tous les réglages passent par des variables d'environnement, définies dans le fichier `.env` (non versionné). Le fichier `.env.example` sert de modèle.

| Variable           | Rôle                                         | Valeur par défaut      |
|--------------------|----------------------------------------------|------------------------|
| `DB_NAME`          | Nom de la base de données                    | `fil_rouge_devops`     |
| `DB_USER`          | Utilisateur MySQL de l'application (≠ `root`)| `app_user`             |
| `DB_PASSWORD`      | Mot de passe de cet utilisateur              | obligatoire            |
| `DB_ROOT_PASSWORD` | Mot de passe administrateur MySQL            | obligatoire            |
| `JWT_SECRET`       | Clé de signature des tokens de connexion     | obligatoire            |
| `FRONTEND_PORT`    | Port d'accès à l'application sur la machine  | `8080`                 |

Si une variable obligatoire manque, `docker compose` s'arrête avec un message explicite.

## Vérifier que l'application fonctionne

1. **État des conteneurs** : les trois services doivent être démarrés, `db` et `backend` en `healthy`.
   ```bash
   docker compose ps
   ```
2. **API et base de données, à travers Nginx** :
   ```bash
   curl http://localhost:8080/api/health
   ```
   Résultat attendu : `{"status":"ok","database":"up"}`
3. **Parcours dans le navigateur** (http://localhost:8080) : créer un compte, se connecter, modifier son profil, enregistrer.
4. **Données en base** :
   ```bash
   docker compose exec db sh -c 'mysql -u $MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DATABASE -e "SELECT id, email FROM users;"'
   ```
   (sous PowerShell, saisir plutôt `docker compose exec db mysql -u app_user -p fil_rouge_devops` puis la requête dans le client)
5. **Persistance** :
   ```bash
   docker compose down
   docker compose up -d
   ```
   Se reconnecter avec le même compte : il existe toujours.

## Choix de configuration

- **Nginx en reverse proxy** : le navigateur ne parle qu'à une seule adresse. Les appels `/api` sont transmis au backend, ce qui évite toute configuration CORS et laisse le code JavaScript inchangé.
- **Backend et base non exposés** : aucun `ports:` sur ces services, seul le frontend est publié.
- **Volume nommé `db_data`** : les données MySQL survivent à la suppression des conteneurs.
- **Initialisation automatique** : `database/schema.sql` est monté dans `/docker-entrypoint-initdb.d/` et exécuté au premier démarrage de la base.
- **Healthchecks et `depends_on`** : la base démarre d'abord, puis le backend (quand la base est saine), puis le frontend (quand le backend est sain).
- **Utilisateur applicatif dédié** : le backend se connecte avec `DB_USER`, jamais avec le compte administrateur.
- **Images allégées et sûres** : bases Alpine, `.dockerignore` dans chaque service (aucun `.env` ni `node_modules` dans les images), backend exécuté avec l'utilisateur non privilégié `node`.

## Test effectué

> À compléter avec ton propre test avant de rendre le dépôt.

- Date : …
- Environnement : (Windows 11 + Docker Desktop, version …)
- Commande : `docker compose up --build` depuis un dépôt fraîchement cloné
- Résultat de `docker compose ps` : …
- Résultat de `curl http://localhost:8080/api/health` : …
- Parcours navigateur (inscription, connexion, modification du profil) : …
- Test de persistance (`down` puis `up`) : …

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `no configuration file provided: not found` | Commande lancée hors de la racine du dépôt | Se placer dans le dossier qui contient `compose.yaml` |
| `required variable ... is missing a value` | `.env` absent ou incomplet | Créer `.env` depuis `.env.example` |
| Le conteneur `db` redémarre en boucle | `DB_USER` vaut `root` | Utiliser un autre nom (ex. `app_user`) |
| `Access denied` après avoir changé un mot de passe | MySQL garde les valeurs de la première initialisation | `docker compose down -v` puis relancer (les données sont perdues) |
| `port is already allocated` | Le port 8080 est déjà utilisé | Changer `FRONTEND_PORT` dans `.env` |
| `502 Bad Gateway` | Le backend n'est pas prêt ou a échoué | `docker compose logs backend` |

## Structure du dépôt

```
projet_fil_rouge_devops/
├── frontend/       # pages HTML/CSS/JS, nginx.conf, Dockerfile
├── backend/        # API Express, Dockerfile
├── database/       # schema.sql
├── docs/           # architecture.md
├── compose.yaml    # orchestration des trois services
├── .env.example    # modèle de configuration (sans secret)
├── .gitignore
└── README.md
```

## Sécurité

Aucun secret n'est versionné : `.env` est ignoré par Git, seul `.env.example` (valeurs fictives) est publié. Les `.dockerignore` empêchent aussi qu'un `.env` local soit copié dans une image.