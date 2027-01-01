# API

Les routes vivent dans `src/app/api`. La documentation historique plus détaillée reste dans `src/app/api/README.md` et `src/app/api/services/external/README.md`.

## Auth

| Route | Rôle |
|---|---|
| `/api/auth/[...nextauth]` | NextAuth |
| `/api/auth/signup` | Création de compte, jeton `NEXT_API_TOKEN` obligatoire |
| `/api/public/gdpr-request` | Demande publique d'exercice des droits |
| `/api/rgpd/*` | Suivi, export, anonymisation, conservation, audit |

## Métier

| Route | Rôle |
|---|---|
| `/api/user` | Utilisateur courant |
| `/api/session-photos` | Photos de session |
| `/api/session-photos/share` | Partage email des photos |
| `/api/uploadFiles` | Upload de fichiers |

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
| `/booking` | Réservation |
| `/session-photos` | Photos d'une session |

Le proxy (`src/proxy.ts`) applique CORS et le contrôle du jeton.
