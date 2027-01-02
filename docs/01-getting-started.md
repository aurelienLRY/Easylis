# Démarrage

## Prérequis

- Node.js **>= 18** (Node 22 recommandé)
- npm
- MongoDB local de développement (`npm run dev:db`), sans Atlas ni Docker
- Optionnel : Docker, pour lancer Mongo de test via `docker-compose.test.yml`

## Installation

```bash
npm install
cp exemple.env .env.local
```

Renseigner ensuite les variables décrites dans [Variables d'environnement](./03-environment.md).

## Lancer l'application

```bash
npm run dev:db
npm run dev
```

En développement, `MONGODB_URI` doit pointer vers `mongodb://127.0.0.1:27017/easylis_dev`. `NEXTAUTH_URL` doit valoir `http://localhost:3000`, et `NEXTAUTH_SECRET` doit être renseigné. Les instances déjà en production gardent leur URI Atlas côté hébergeur.

L'application est disponible sur [http://localhost:3000](http://localhost:3000).

Si la base ne contient encore aucun compte, la première visite ouvre `/install`. L'exploitant y saisit son identité (raison sociale, adresse, SIRET) et crée le compte gérant. Voir [Installation, paramètres et rôles](./14-install-settings.md).

## Scripts utiles

| Script | Rôle |
|---|---|
| `npm run dev:db` | Base Mongo locale persistante |
| `npm run dev` | Serveur de développement |
| `npm run dev:seed` | Jeu de démo local : salarié, sessions, historique N-1 / N-2 |
| `npm run db:migrate-interventions` | Reprend le suivi des sessions et réservations |
| `npm run vapid:ensure` | Ajoute les clés VAPID locales si elles manquent |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run ts-check` | Vérification TypeScript |
| `npm test` | Tests unitaires et d'intégration |
| `npm run test:env` | Crée `.env.test` depuis l'exemple |
| `npm run test:seed` | Crée l'utilisateur de test |
| `npm run lint` | Analyse ESLint |

## Première connexion en test

Voir [Environnement de test](./04-test-environment.md). Le compte de démonstration n'est **pas** un compte de production.
