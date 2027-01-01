# Démarrage

## Prérequis

- Node.js **>= 18** (Node 22 recommandé)
- npm
- Accès à une base MongoDB (locale de test ou Atlas)
- Optionnel : Docker, pour lancer Mongo de test via `docker-compose.test.yml`

## Installation

```bash
npm install
cp exemple.env .env.local
```

Renseigner ensuite les variables décrites dans [Variables d'environnement](./03-environment.md).

## Lancer l'application

```bash
npm run dev
```

L'application est disponible sur [http://localhost:3000](http://localhost:3000).

## Scripts utiles

| Script | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run ts-check` | Vérification TypeScript |
| `npm test` | Tests unitaires et d'intégration |
| `npm run test:env` | Crée `.env.test` depuis l'exemple |
| `npm run test:seed` | Crée l'utilisateur de test |
| `npm run lint` | Analyse ESLint |

## Première connexion en test

Voir [Environnement de test](./04-test-environment.md). Le compte de démonstration n'est **pas** un compte de production.
