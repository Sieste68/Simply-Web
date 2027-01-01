# syntax=docker/dockerfile:1
# Image de Simply Asso Web : serveur NestJS, qui fournit aussi l'interface React.
# Construction : docker/construire.sh (une plateforme, pour essayer) ou docker/publier.sh (Intel et ARM).

# --- Interface (Vite) ---
FROM node:26-slim AS interface
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
# Guide d'installation, repris dans le guide d'utilisation (frontend/guide)
COPY installation/INSTALLATION.md /src/installation/INSTALLATION.md
# Version de l'interface, comparée à celle du serveur (avis « Nouvelle version installée »)
ARG VERSION=dev
RUN VITE_VERSION="$VERSION" npm run build

# --- Bibliothèques du serveur, pour l'exécution ---
# Préparées d'après les seuls fichiers de dépendances, jamais d'après le code : tant qu'ils ne changent pas,
# l'étape est reprise du cache et la couche node_modules de l'image reste identique d'une version à l'autre
# (une mise à jour ne télécharge alors que le code, quelques Mo, au lieu de ~72 Mo).
FROM node:26-slim AS dependances
WORKDIR /src/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
# Retire TypeScript, les moteurs Prisma des autres bases, .map et .d.ts (docker/alleger.mjs)
COPY docker/alleger.mjs /src/alleger.mjs
RUN node /src/alleger.mjs /src/backend

# --- Serveur (NestJS + client Prisma) : compilation ---
FROM node:26-slim AS serveur
WORKDIR /src/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY backend/ ./
# DATABASE_URL fictive : prisma.config.ts l'exige, mais la génération ne se connecte pas
RUN DATABASE_URL=postgresql://construction@localhost/construction npx prisma generate \
 && npm run build

# --- Image livrée ---
# Ordre voulu : ce qui change rarement d'abord (système, bibliothèques), la version et le code ensuite.
FROM node:26-slim
ENV NODE_ENV=production \
    TZ=Europe/Paris \
    PORT=3000 \
    DOSSIER_INTERFACE=/app/interface \
    DOSSIER_GUIDE_COMPLET=/app/guide-complet \
    DOSSIER_FICHIERS=/donnees/fichiers \
    DOSSIER_SAUVEGARDES=/sauvegardes \
    FICHIER_ENV=/config/app/simplyasso.env
# npm et npx ne servent pas à l'exécution (le point d'entrée appelle node et prisma)
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
WORKDIR /app
COPY --from=dependances /src/backend/node_modules ./node_modules
# Version déclarée après les bibliothèques : elle change à chaque publication
ARG VERSION=dev
LABEL org.opencontainers.image.title="Simply Asso Web" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.source="https://github.com/Sieste68/Simply-Web"
ENV SIMPLYASSO_VERSION=${VERSION}
COPY --from=serveur /src/backend/dist ./dist
COPY --from=serveur /src/backend/prisma ./prisma
COPY --from=serveur /src/backend/package.json ./
COPY docker/prisma.config.mjs ./
COPY --from=interface /src/frontend/dist ./interface
# Édition complète du guide : hors de l'interface, servie par le serveur aux seuls administrateurs
COPY --from=interface /src/frontend/guide-complet ./guide-complet
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/simplyasso
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/premier-utilisateur').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
# Démarre en root pour régler les droits des dossiers montés, puis passe à l'utilisateur « node »
ENTRYPOINT ["simplyasso"]
CMD ["serveur"]
