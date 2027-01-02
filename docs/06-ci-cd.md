# CI/CD

La pipeline GitHub Actions est définie dans `.github/workflows/ci.yml`.

## Déclencheurs

- push sur `STAGING`, `PRE-PRODUCTION`, `PRODUCTION`
- pull request vers ces trois branches

## Jobs

1. **quality** : `npm ci`, `npm run ts-check`, `npm test`
2. **lint** : `npm run lint` (les règles React Compiler trop strictes pour le code actuel sont désactivées, voir `eslint.config.mjs`)
3. **build** : build Next.js avec des variables factices de CI
4. **branch-flow** : vérifie l'origine des PR
   - vers `PRODUCTION` : uniquement `PRE-PRODUCTION`
   - vers `PRE-PRODUCTION` : uniquement `STAGING`

Le workflow `cd.yml` est manuel (`workflow_dispatch`). Il déclenche le webhook Coolify si le secret `COOLIFY_WEBHOOK` est défini sur l'environnement GitHub ciblé.

## Protection des branches

Les rulesets GitHub exigent, avant tout merge vers `STAGING`, `PRE-PRODUCTION` ou `PRODUCTION` :

- une pull request
- les checks `Qualité (types + tests)`, `Lint` et `Build Next.js`
- le check `Contrôle du flux de branches` pour `PRE-PRODUCTION` et `PRODUCTION`
- une branche à jour par rapport à la cible

Un merge vers `PRODUCTION` n'est possible que depuis `PRE-PRODUCTION`, après succès de ces tests.

## Secrets GitHub à prévoir plus tard

Pour un déploiement réel, ajouter dans GitHub :

- `MONGODB_URI`
- `NEXTAUTH_SECRET`
- `ENCRYPTION_KEY`
- secrets SMTP / Google

La CI actuelle **ne déploie pas**. Elle valide le code. Le déploiement reste géré par l'hébergeur (Coolify / Nixpacks) jusqu'à la mise en place d'un CD dédié, notamment pour un second client.

## Lancer l'équivalent en local

```bash
npm ci
npm run ts-check
npm test
npm run lint
npm run build
```
