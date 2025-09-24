# Déploiement préproduction Tiillo – septembre 2025

## Avancement actuel
- **Dépôt Git** : projet cloné depuis `https://github.com/llconsulting2b-ui/Tiillo` (branche `codex/e2e-full-flow`) sur `/var/www/tiillo-preprod/Tiillo`.
- **Node & package manager** : Corepack activé, utilisation de `pnpm@9.12.1` (d’après `packageManager`).
- **Base de données** : PostgreSQL 16 installé. Base `tiillo_preprod` et rôle `tiillo_preprod_user` créés avec droits dédiés. Le schema Prisma a été appliqué (`pnpm exec prisma db push`) puis les données de test injectées via `node scripts/seed-local.js`.
- **Variables d’environnement** : fichier `/var/www/tiillo-preprod/Tiillo/tiillo_website/app/.env` créé avec `DATABASE_URL`, `NEXTAUTH_URL=https://tiillo-preprod.tiillo.com` et un `NEXTAUTH_SECRET` généré.
- **Dépendances** : installation via `corepack pnpm install`. Ajout des packages `@aws-sdk/client-s3` et `@aws-sdk/s3-request-presigner` nécessaires au module `lib/s3.ts`.
- **Build** : `pnpm run build` échoue encore à l’étape de vérification TypeScript sur `app/app/api/admin/candidates/experiences/route.ts` (incompatibilité de type sur `profile.languages`).
- **DNS** : enregistrement `tiillo-preprod.tiillo.com` → `31.97.193.175` configuré chez LWS, propagation vérifiée (`dig`).

## Correctif code en attente
Pour finaliser le build, adapter `profile.languages` dans `app/app/api/admin/candidates/experiences/route.ts` :
1. mettre `languages: string[];` dans le type `CandidateVerificationEntry`.
2. lors du mapping (ligne ~369), caster uniquement les valeurs `string` :
   ```ts
   languages: Array.isArray(candidate.candidateProfile?.languages)
     ? (candidate.candidateProfile!.languages as unknown[]).filter(
         (language): language is string => typeof language === 'string'
       )
     : [],
   ```
3. relancer `corepack pnpm run build`.

## Étapes restantes après build OK
1. **Démarrage applicatif** :
   - `pm2 start "corepack pnpm start" --name tiillo-preprod --cwd /var/www/tiillo-preprod/Tiillo/tiillo_website/app`
   - `pm2 save` pour la persistance.
2. **Nginx** : créer `/etc/nginx/sites-available/tiillo-preprod.conf` (reverse proxy vers `127.0.0.1:3000`), activer via symlink et `sudo nginx -t && sudo systemctl reload nginx`.
3. **SSL** : `sudo certbot --nginx -d tiillo-preprod.tiillo.com` pour le certificat Let’s Encrypt.
4. **Vérifications** :
   - `pm2 status && pm2 logs tiillo-preprod`
   - `sudo tail -f /var/log/nginx/tiillo-preprod.error.log`
   - visite https://tiillo-preprod.tiillo.com
5. **Documentation / repo** :
   - Reporter les dépendances AWS dans `package.json` et le lockfile (`pnpm add` en local) puis commit/push.
   - Créer une PR pour intégrer la correction `languages` et les fix de build.

## Notes diverses
- `apt update` affiche des doublons dans `/etc/apt/sources.list.d/ubuntu-mirrors.list`; à nettoyer plus tard (pas bloquant).
- Le site existant (`monsite` via PM2 + Nginx) reste inchangé.
- Penser à préparer un `.env.production` complet (clés AWS, e-mails, etc.) avant passage en production dédiée.
