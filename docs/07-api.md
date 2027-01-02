# API

Les routes vivent dans `src/app/api`. La documentation historique plus détaillée reste dans `src/app/api/README.md` et `src/app/api/services/external/README.md`.

## Auth

| Route | Rôle |
|---|---|
| `/api/auth/[...nextauth]` | NextAuth |
| `/api/auth/signup` | Création de compte, jeton `NEXT_API_TOKEN` obligatoire |
| `/api/public/gdpr-request` | Demande publique d'exercice des droits |
| `GET /api/public/install-status` | État de la première installation |
| `GET /api/public/branding` | Marque, logo et identité affichable |
| `POST /api/install` | Première installation : identité + compte gérant |
| `GET` / `PUT /api/settings` | Paramètres d'exploitation, gérant uniquement |
| `POST /api/settings/logo` | Upload du logo hors `public` |
| `GET /api/settings/backup` | Sauvegarde ZIP base + fichiers, gérant uniquement |
| `GET /api/settings/export` | Export JSON lisible des données, gérant uniquement |
| `GET /api/media/*` | Restitution des images stockées, y compris après un redéploiement |
| `GET /api/roles` | Table des rôles, session obligatoire |
| `GET` / `POST /api/staff` | Équipe, gérant uniquement |
| `PATCH /api/staff/:id` | Changement de rôle, gérant uniquement |
| `/api/rgpd/*` | Suivi, export, anonymisation, conservation, audit, gérant uniquement |

## Métier

| Route | Rôle |
|---|---|
| `/api/user` | Utilisateur courant |
| `GET` / `POST /api/tutorial` | État et enregistrement du tuto des nouveautés |
| `GET` / `POST` / `DELETE /api/notifications` | Abonnement des navigateurs aux notifications de réservation |
| `/api/session-photos` | Photos de session |
| `/api/session-photos/share` | Partage email des photos |
| `/api/uploadFiles` | Upload de l'avatar hors `public` |

## Google Calendar

| Route | Rôle |
|---|---|
| `/api/services/google` | Démarre OAuth |
| `/api/services/google/callback` | Callback OAuth |
| `/api/services/google/check-token` | Validité du token |
| `/api/services/google/refresh-token` | Refresh |
| `/api/services/google/events` | CRUD événements |
| `/api/services/google/events/check-exists` | Existence d'un événement |

## Email

| Route | Rôle |
|---|---|
| `/api/services/email/send` | Envoi d'email, session back-office obligatoire |

## API externe (site marchand)

Préfixe : `/api/services/external`

Toutes ces routes exigent :

```
Authorization: Bearer <NEXT_API_OUT_SERVICES>
```

| Route | Rôle |
|---|---|
| `/activities` | Liste des activités |
| `/spots` | Liste des spots |
| `/sessions` | Sessions |
| `/booking` | Réservation. Une demande `Waiting` du site prévient l'équipe par notification |
| `/session-photos` | Photos d'une session |

Le proxy (`src/proxy.ts`) applique CORS et le contrôle du jeton.
