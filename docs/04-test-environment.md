# Environnement de test

L'objectif est de tester Easylis **sans toucher** à la base de production ni au cluster Atlas.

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

Ces identifiants sont **uniquement** destinés à l'environnement de test.

## Ce que les tests couvrent aujourd'hui

- Calculs de chiffre d'affaires
- Formatage de dates
- Capitalisation
- Création d'utilisateur + vérification bcrypt sur Mongo isolé
- Modèle User réel et déchiffrement du profil
- Chiffrement des données personnelles CustomerSession
- Utilitaires sessions, clients, recherche
- Jetons de partage photos

## Ce qui reste manuel

- OAuth Google Calendar
- Envoi SMTP réel
- Upload photos vers l'API de stockage
- Parcours dashboard complet dans le navigateur

## Commandes

| Commande | Rôle |
|---|---|
| `npm test` | Lance Vitest une fois |
| `npm run test:watch` | Mode watch |
| `npm run test:coverage` | Couverture |
| `npm run test:db` | Démarre Mongo Docker de test |
| `npm run test:seed` | Crée l'utilisateur de test |
