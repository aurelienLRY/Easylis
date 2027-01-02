# Base de données locale de développement

Le développement se fait sur une MongoDB locale. Les logiciels déjà en production ne changent pas : ils continuent de lire le `MONGODB_URI` Atlas configuré chez l'hébergeur.

## Pourquoi

Le cluster Atlas n'est pas nécessaire pour coder. Une base locale évite aussi les coupures DNS du type `querySrv ENOTFOUND`.

## Lancer la base

Dans un premier terminal :

```bash
npm run dev:db
```

Le script démarre Mongo sur `127.0.0.1:27017`, base `easylis_dev`. Les données restent dans `.data/mongo-dev`, ignoré par Git.

Aucun Docker ni installation MongoDB Community n'est requis : le binaire vient de `mongodb-memory-server`, déjà utilisé par les tests.

## Brancher l'application

Dans `.env.local` uniquement :

```
MONGODB_URI=mongodb://127.0.0.1:27017/easylis_dev
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=une_valeur_secrete_locale
```

Puis, dans un second terminal :

```bash
npm run dev
```

Si la base est vide, l'application ouvre `/install`.

Pour un jeu de démonstration local (compte salarié, 2 activités, 4 sessions en cours, 5 sessions passées, historique 2025 et 2026 pour les stats) :

```bash
npm run dev:seed
```

Le script refuse toute URI qui n'est pas `localhost` ou `127.0.0.1`. Les avatars et le logo restent dans `storage/`, avec une copie dans la collection `mediafiles` de la base locale.

## Compte salarié de démonstration

`npm run db:migrate-interventions` reprend le suivi des anciennes fiches, uniquement sur la base locale. Le seed local attribue déjà un responsable à chaque session et réservation de démo.

Après `npm run dev:seed` :

| Champ | Valeur |
|---|---|
| Email | `salarie@example.com` |
| Mot de passe | `Test1234!` |
| Rôle | `SALARIE` |

Le gérant local reste `zoe@example.com` / `Test1234!`. Le seed remet aussi `completedTutorials` à vide, pour revoir le tuto des nouveautés. Les notifications push demandent les clés VAPID locales, voir [Notifications de réservation](./19-notifications.md).

## Ce qui ne change pas

| Environnement | Base |
|---|---|
| PC de développement | `easylis_dev` locale |
| Tests `npm test` | Mongo éphémère en mémoire |
| Staging / production | URI Atlas de l'hébergeur |

Ne jamais copier l'URI locale dans Coolify, ni l'URI de production dans `.env.local` pendant le développement courant.

## Arrêt

`Ctrl+C` dans le terminal de `npm run dev:db`. Les données sont conservées pour le prochain lancement.
