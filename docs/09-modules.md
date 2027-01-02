# Modules et fonctions publiques

Cette page documente les **fonctions exportées**. Les détails d'implémentation restent dans le code.

## Server Actions (`src/libs/ServerAction`)

### Utilisateur
- `GET_USER_SESSION` : utilisateur de la session courante
- `GET_USER_BY_ID` : lecture par identifiant
- `UPDATE_USER` : mise à jour du profil
- `/api/tutorial` : lecture et enregistrement du tuto des nouveautés
- `/api/notifications` : enregistrement des navigateurs et notifications de réservation. Les clés VAPID manquantes sont créées en base

### Activités
- `GET_ACTIVITIES`, `GET_ACTIVITY_BY_ID`
- `CREATE_ACTIVITY`, `UPDATE_ACTIVITY`, `DELETE_ACTIVITY`

### Spots
- `GET_SPOTS`, `GET_SPOT_BY_ID`
- `CREATE_SPOT`, `UPDATE_SPOT`, `DELETE_SPOT`

### Sessions
- `GET_SESSIONS`, `GET_SESSION_BY_ID`, `GET_SESSIONS_WITH_DETAILS`
- `CREATE_SESSION`, `UPDATE_SESSION`, `DELETE_SESSION`

### Réservations clients
- `GET_CUSTOMER_SESSIONS`, `GET_CUSTOMER_SESSION_BY_ID`
- `CREATE_CUSTOMER_SESSION`, `UPDATE_CUSTOMER_SESSION`
- `CANCEL_CUSTOMER_SESSION`, `DELETE_CUSTOMER_SESSION`

### Interventions
- `recordStaffIntervention` / `recordWebsiteIntervention` : journal et responsable affiché
- `attachSessionHandlers` : pastilles sur une session et ses réservations
- `migrateInterventionTracking` : reprise des anciennes fiches

### Emails
- `CREATE_EMAIL_LOG`, `CREATE_EMAIL_LOG_SERVER`
- `GET_EMAIL_LOGS`, `UPDATE_EMAIL_LOG_STATUS`, `GET_EMAIL_STATS`
- `GET_EMAIL_TEMPLATE`, `CREATE_EMAIL_TEMPLATE`, `UPDATE_EMAIL_TEMPLATE`

### Calendrier
- `CREATE_EVENT`, `GET_EVENT_BY_SESSION_ID`, `UPDATE_EVENT`, `DELETE_EVENT`

Chaque action de mutation valide les données (Yup) puis applique une sanitization XSS avant écriture.

## Utils (`src/utils`)

| Fonction | Rôle |
|---|---|
| `crypto.encrypt` / `crypto.decrypt` | Chiffrement des données personnelles |
| `formatDate` | Date `YYYY-MM-DD` |
| `formatDateTime` | Date/heure ISO pour Google Calendar |
| `calculateSessionIncome` | CA d'une session hors annulations |
| `calculateSessionsIncome` | CA d'une liste de sessions |
| `capitalizeFirstLetter` | Normalisation des noms |
| `cn` | Fusion de classes CSS |
| `uploadAvatarAction` | Enregistre l'avatar dans `storage/avatars` |
| `resolveAvatarSrc` | URL d'affichage, anciens chemins `public` compris |
| `buildYearlyComparisonSeries` / `buildMonthlyComparisonSeries` / `buildSpotYearComparison` | Comparaison des stats avec N-1 et N-2 |
| `buildHandlerInitials` / `resolveHandlerAvatar` | Pastille du responsable |
| `getTutorialSteps` / `hasCompletedTutorial` | Tuto des nouveautés selon le rôle |
| `canReceiveStaffNotifications` / `buildPendingBookingNotification` | Destinataires et texte des notifications |

## Base de données

- `connectDB` / `connectDBOnce` : connexion Mongoose réutilisée
- Les modèles chiffrent à l'écriture et déchiffrent à la lecture
- `AppSettings` : identité de l'exploitant
- `Role` : gérant et salarié

## Installation, paramètres et médias

- `getAppSettings` / `saveAppSettings` / `isAppInstalled` / `getPublicBranding`
- `ensureRoles` / `ensureUserRoles`
- `getStorageRoot` / `writeStorageFile` / `readMediaFile` / `persistMediaFile`
- Détail : [Installation, paramètres et rôles](./14-install-settings.md)

## Proxy

`proxy()` dans `src/proxy.ts` :

1. gère le preflight CORS
2. vérifie le Bearer des API externes
3. exige un JWT NextAuth pour `/dashboard`
4. refuse à un salarié `/dashboard/setting`, `/dashboard/rgpd` et `/dashboard/staff`

## Mailer

`nodeMailerSender` envoie un email SMTP, journalise le résultat et peut retry.

## Google Calendar côté client

- `syncCalendar` : synchronisation bulk
- `generateEvent` : transforme une session en événement Google
- fetchers `add` / `update` / `delete` / `check-exists`
