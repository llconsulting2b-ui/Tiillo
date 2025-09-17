# Commandes utiles

## Gestion de la base de donnees

- `docker compose up -d` : demarre PostgreSQL + Adminer
- `docker compose down` : arrete et supprime les conteneurs
- `npx prisma db push` : applique le schema Prisma sur la base cible
- `node scripts/seed-local.js` : injecte des donnees de test locales
- `yarn prisma studio` : ouvre l'interface Prisma Studio

## Application Next.js

- `yarn dev` : demarre le serveur de developpement
- `yarn build` : construit la version production
- `yarn start` : lance la version production
- `yarn lint` : verifie la qualite du code
- `yarn tsc --noEmit` : verifie la compilation TypeScript sans generer de fichiers

## Maintenance

- `docker compose logs postgres -f` : suit les logs PostgreSQL
- `docker compose exec postgres psql -U postgres -d tiillo_db` : ouvre un shell SQL
- `rm -rf node_modules yarn.lock && yarn install` : reinstallation propre des dependances
- `yarn prisma migrate diff --from-empty --to-schema-datasource --script` : genere un script SQL a partir du schema courant
