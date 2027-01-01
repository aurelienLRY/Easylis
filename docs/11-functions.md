# Catalogue des fonctions

Cette page recense les fonctions exportées. Chaque fonction publique du code porte un commentaire JSDoc ou un en-tête de module.

## Authentification et proxy

| Fonction | Fichier | Rôle |
|---|---|---|
| `authOptions` | `src/app/api/auth/auth.ts` | Config NextAuth credentials + JWT |
| `proxy` | `src/proxy.ts` | CORS, Bearer externe, protection `/dashboard` |
| `getAllowedOrigins` | `src/proxy.ts` | Origines CORS |
| `getRouteConfig` | `src/proxy.ts` | Politique par route |
| `handleCors` | `src/proxy.ts` | Preflight et contrôle du jeton |
| `requireDashboardAuth` | `src/proxy.ts` | Redirection si JWT absent |

## Base de données

| Fonction | Rôle |
|---|---|
| `connectDB` | Ouvre ou réutilise la connexion Mongoose |
| `connectDBOnce` | Connexion pour API / Server Actions |
| `disconnectDB` | Fermeture explicite en développement |
| `isDBConnected` | État de la connexion |

## Server Actions

### Utilisateur
| Fonction | Rôle |
|---|---|
| `validateUser` | Validation Yup |
| `xssUser` | Sanitization XSS |
| `UPDATE_USER` | Mise à jour du profil |
| `GET_USER_BY_ID` | Lecture par id |
| `GET_USER_SESSION` | Utilisateur connecté, sans mot de passe |

### Activités
| Fonction | Rôle |
|---|---|
| `validateActivity` / `xssActivity` | Validation et nettoyage |
| `CREATE_ACTIVITY` / `UPDATE_ACTIVITY` / `DELETE_ACTIVITY` | Écriture |
| `GET_ACTIVITIES` / `GET_ACTIVITY_BY_ID` | Lecture |

`DELETE_ACTIVITY` refuse la suppression si une session utilise encore l'activité.

### Spots
| Fonction | Rôle |
|---|---|
| `validateSpot` / `xssSpot` | Validation et nettoyage |
| `CREATE_SPOT` / `UPDATE_SPOT` / `DELETE_SPOT` | Écriture |
| `GET_SPOTS` / `GET_SPOT_BY_ID` | Lecture |

### Sessions
| Fonction | Rôle |
|---|---|
| `validateSession` / `xssSession` | Validation et nettoyage |
| `CREATE_SESSION` / `UPDATE_SESSION` / `DELETE_SESSION` | Écriture (`DELETE` exige le statut Archived) |
| `GET_SESSIONS` / `GET_SESSION_BY_ID` / `GET_SESSIONS_WITH_DETAILS` | Lecture |
| `GET_SERVER_SESSION_WITH_DETAILS` | Agrège activité, spot, réservations |
| `GET_SERVER_SESSIONS_WITH_DETAILS` | Agrège toutes les sessions |

### Réservations
| Fonction | Rôle |
|---|---|
| `validateCustomerSession` / `xssCustomerSession` | Validation et nettoyage |
| `CREATE_CUSTOMER_SESSION` | Ajoute un client et incrémente `placesReserved` |
| `UPDATE_CUSTOMER_SESSION` | Met à jour la réservation |
| `CANCEL_CUSTOMER_SESSION` | Passe en Canceled et libère les places |
| `DELETE_CUSTOMER_SESSION` | Suppression définitive |
| `GET_CUSTOMER_SESSIONS` / `GET_CUSTOMER_SESSION_BY_ID` | Lecture |

### Emails et calendrier interne
| Fonction | Rôle |
|---|---|
| `CREATE_EMAIL_LOG` | Journal après un envoi authentifié |
| `CREATE_EMAIL_LOG_SERVER` | Journal pour un envoi automatique |
| `GET_EMAIL_LOGS` / `UPDATE_EMAIL_LOG_STATUS` / `GET_EMAIL_STATS` | Consultation |
| `CREATE_EMAIL_TEMPLATE` / `GET_EMAIL_TEMPLATE` / `GET_EMAIL_TEMPLATE_BY_SCENARIO` / `UPDATE_EMAIL_TEMPLATE` | Modèles |
| `CREATE_EVENT` / `GET_EVENT_BY_SESSION_ID` / `UPDATE_EVENT` / `DELETE_EVENT` | Mapping session ↔ événement Google |

## Utilitaires

| Fonction | Rôle |
|---|---|
| `crypto.encrypt` / `crypto.decrypt` | Chiffrement des données personnelles |
| `capitalizeFirstLetter` | Première lettre majuscule, reste minuscule |
| `cn` | Fusion de classes Tailwind |
| `getNestedValue` | Lecture `a.b.c` |
| `SearchInObject` | Recherche texte récursive |
| `formatDate` | `YYYY-MM-DD` |
| `formatDateTime` | ISO pour Google Calendar |
| `formatDateToLocaleDateString` | Date française longue |
| `getMonthString` / `getMonthValue` / `getYearString` | Libellés de période |
| `calculateSessionIncome` / `calculateSessionsIncome` / `calculateSessionIncomeByMonth` | Chiffre d'affaires |
| `calculateNumberOfSessions` / `calculateInscrit` | Compteurs dashboard |
| `filterSessionsForDashboard` | 4 prochaines sessions actives |
| `classifySpots` / `classifyActivities` / `getSessionByStatus` | Agrégats dashboard |
| `customerIsCancelled` / `customerIsWaiting` / `customerWaitingCount` | Statuts clients |
| `getCustomerStatusDisplay` / `typeOfReservation` | Libellés UI |
| `countAllWaitingCustomers` | Clients en attente, toutes sessions |
| `createPhotoShareToken` / `verifyPhotoShareToken` | Liens photos signés |
| `uploadAvatarAction` / `checkAvatarExists` | Avatar |
| `createResponse` | Réponse API standardisée |

## Mailer

| Fonction | Rôle |
|---|---|
| `nodeMailerSender` | Envoi SMTP avec retry et journal |
| `nodeMailerSenderSimple` | Variante booléenne |
| `nodeMailerSenderAPI` | Envoi depuis une route API |
| `EmailClientService.sendEmail` | Appel client vers `/api/services/email/send` |
| `analyzeEmailError` / `getUserFriendlyMessage` / `isRetryableError` | Diagnostic SMTP |
| `generateEmail` / `generateEmailTemplate` | HTML |
| `addCustomerTemplate` / `cancelCustomerTemplate` / `updateCustomerTemplate` / `updateSessionTemplate` / `bookingRequestTemplate` / `sessionPhotosShareTemplate` | Scénarios |

## Google Calendar

| Fonction | Rôle |
|---|---|
| `GoogleAuthorization` | URL OAuth |
| `refreshAccessToken` / `checkToken` | Tokens |
| `addEvent` / `getEvent` / `updateEvent` / `deleteEvent` | API Google |
| `generateEvent` | Session → événement |
| `syncCalendar` | Synchronisation bulk |
| `fetcherAddEvent` / `fetcherUpdateEvent` / `fetcherDeleteEvent` | Appels client |
| `fetcherCheckToken` / `fetcherRefreshToken` / `fetcherCheckEventExists` | Tokens et existence |

## Hooks

| Fonction | Rôle |
|---|---|
| `useGoogleCalendar` | OAuth et sync côté client |
| `useCustomer` | Création / modification / annulation de réservation |
| `useMailer` | Envoi d'emails côté client |

## API HTTP

Voir [API](./07-api.md). Chaque handler exporté (`GET`, `POST`, `PUT`, `DELETE`) est commenté dans son `route.ts`.

## Tests et seed

| Fonction | Fichier | Rôle |
|---|---|---|
| `loadEnvFile` | `scripts/seed-test.mjs` | Charge `.env.test` puis `.env.test.example` |
| `capitalizeFirstLetter` | `scripts/seed-test.mjs` | Même normalisation que le modèle User |
