# Installation locale de Tiillo

Ce guide propose trois approches pour disposer d'une base de donnees locale et lancer l'application Next.js.

## Option 1 : Docker (recommandee)

Prerequis : Docker Desktop ou Docker Engine.

1. Copier les variables d'environnement exemple : `cp .env.local.example .env`
2. Demarrer PostgreSQL et Adminer : `docker compose up -d`
3. Attendre que le conteneur `tiillo-postgres` soit `healthy`
4. Pousser le schema Prisma : `npx prisma db push`
5. Peupler la base : `node scripts/seed-local.js`
6. Lancer l'application : `yarn dev`

Adminer est disponible sur http://localhost:8080 (login `postgres` / `postgres`, base `tiillo_db`).

## Option 2 : Import SQL direct

1. Lancer PostgreSQL (Docker ou instance locale)
2. Creer la base si besoin : `createdb tiillo_db`
3. Importer le dump fourni :
   - `psql -U postgres -d tiillo_db -f database-export.sql`
4. Mettre a jour `.env` avec `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tiillo_db`
5. Lancer `yarn dev`

## Option 3 : Installation PostgreSQL classique

1. Installer PostgreSQL nativement et demarrer le serveur
2. Executer `npx prisma db push` pour generer le schema
3. Peupler avec `node scripts/seed-local.js` ou vos propres donnees
4. Lancer `yarn dev`

## Comptes de test

- Administrateur : `admin@tiillo.com` / `admin123`
- Etablissement : `test@restaurant.com` / `test123`
- Candidat : `marie.dupont@email.com` / `password123`

Reportez-vous au fichier `COMMANDES_UTILES.md` pour une liste complete des commandes disponibles.
