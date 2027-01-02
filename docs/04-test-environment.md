# Environnement de test

L'objectif est de tester Easylis **sans toucher** à la base de production ni au cluster Atlas.

Le développement quotidien utilise aussi une base locale : `npm run dev:db`. Les tests automatisés restent isolés via `mongodb-memory-server`.

## Deux modes

### 1. Tests automatisés (recommandé, sans Docker)

Les tests utilisent `mongodb-memory-server` : une instance Mongo éphémère est créée en mémoire / localement par Vitest.

```bash
npm test
```

Aucun cluster distant n'est requis.

### 2. Base Mongo locale persistante

Si Docker est disponible :

```bash
docker compose -f docker-compose.test.yml up -d
npm run test:env
npm run test:seed
```

Puis lancer l'app avec les variables de `.env.test`.

Sans Docker, installer MongoDB Community et utiliser :

```
MONGODB_URI=mongodb://127.0.0.1:27017/easylis_test
```

## Compte de test

Après `npm run test:seed` :

| Champ | Valeur |
|---|---|
| Email | `zoe@example.com` |
| Mot de passe | `Test1234!` |
| Username | `testeur` |
| Rôle | `GERANT` |

Ces identifiants sont **uniquement** destinés à l'environnement de test.

En développement local, `npm run dev:seed` ajoute aussi un salarié `salarie@example.com` / `Test1234!`, deux activités, quatre sessions en cours, cinq sessions passées, plus un historique 2026 et 2025 pour comparer les statistiques. Les fiches de démo portent déjà un responsable : gérant, salarié ou site web. Voir [Base de données locale](./15-local-database.md), [Statistiques du dashboard](./16-dashboard-stats.md), [Suivi des interventions](./17-intervention-tracking.md) et [Notifications de réservation](./19-notifications.md).

## Ce que les tests couvrent aujourd'hui

- Calculs de chiffre d'affaires
- Formatage de dates
- Capitalisation
- Création d'utilisateur + vérification bcrypt sur Mongo isolé
- Modèle User réel et déchiffrement du profil
- Chiffrement des données personnelles CustomerSession
- Utilitaires sessions, clients, recherche
- Comparaison des statistiques N-1 / N-2 (année, mois, lieux)
- Jetons de partage photos
- Première installation, paramètres et rôles
- Stockage des avatars et du logo hors `public`, y compris la relecture après disparition du disque
- API `/api/install`, `/api/settings`, `/api/staff`, `/api/media`
- Pastille responsable, initiales, reprise des réservations web
- Emails : nom de la personne, email et téléphone de la société
- Tuto des nouveautés : étapes selon le rôle, enregistrement sur le compte
- Notifications : destinataires, abonnement de plusieurs navigateurs, exclusion du super admin, clés VAPID créées si l'environnement ne les fournit pas

## Ce qui reste manuel

- OAuth Google Calendar
- Envoi SMTP réel
- Upload photos vers l'API de stockage
- Parcours dashboard complet dans le navigateur
- Réception réelle d'une notification push sur téléphone et ordinateur
- Installation réelle contre Atlas, si le DNS Mongo n'est pas joignable en local

## Commandes

| Commande | Rôle |
|---|---|
| `npm test` | Lance Vitest une fois |
| `npm run test:watch` | Mode watch |
| `npm run test:coverage` | Couverture |
| `npm run test:db` | Démarre Mongo Docker de test |
| `npm run test:seed` | Crée l'utilisateur de test |
