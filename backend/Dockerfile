# 1. Image de base : Node.js 22 sur Alpine Linux (petite et légère)
FROM node:22-alpine

# 2. Dossier de travail dans le conteneur
WORKDIR /app

# 3. On copie d'abord SEULEMENT les fichiers de dépendances npm

COPY package*.json ./

# 4. On installe les dépendances de production
RUN npm ci --omit=dev
# npm ci (au lieu de npm install) installe exactement les versions du package-lock.json, ce qui rend le build reproductible. --omit=dev saute les dépendances de développement.

# 5. Ensuite seulement, on copie le code
COPY . .

# 6. Réglages
ENV NODE_ENV=production
EXPOSE 3000

# 7. On n'exécute pas l'app en administrateur
USER node

# 8. Commande de démarrage
CMD ["node", "server.js"]