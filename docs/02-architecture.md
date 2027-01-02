# Architecture

Easylis est une application Next.js App Router. Le dashboard est protégé par NextAuth. Les données métier sont stockées dans MongoDB.

## Vue d'ensemble

```
Navigateur
  └─ Pages Next.js (`src/app`)
       ├─ NextAuth (`src/app/api/auth`)
       ├─ Server Actions (`src/libs/ServerAction`)
       ├─ Proxy / CORS / auth dashboard (`src/proxy.ts`)
       └─ Services
            ├─ Mailer
            ├─ Google Calendar
            └─ Photos de session
MongoDB
  ├─ développement : base locale `easylis_dev`
  └─ production / staging : Atlas, URI de l'hébergeur
storage/   (avatars et logo, hors public, copie durable dans MongoDB)
```

## Dossiers principaux

| Chemin | Rôle |
|---|---|
| `src/app` | Pages, layouts, routes API |
| `src/components` | UI (formulaires, cartes, graphiques, modules) |
| `src/utils/statsCompare.utils.ts` | Séries statistiques et comparaison N-1 / N-2 |
| `src/libs/ServerAction` | Actions serveur métier |
| `src/libs/database` | Connexion Mongo et modèles Mongoose |
| `src/services` | Mailer, Google Calendar |
| `src/store` | États client Zustand |
| `src/hooks` | Hooks React (auth, calendrier, mailer) |
| `src/proxy.ts` | Protection `/dashboard`, CORS, token API externe, pages gérant |
| `src/libs/settings` | Paramètres d'installation et marque |
| `src/libs/roles` | Rôles gérant / salarié |
| `src/libs/storage` | Fichiers hors `public`, copie durable en base |
| `storage/` | Avatars et logo |

## Données métier

- **User** : compte back-office, avec rôle `GERANT` ou `SALARIE`
- **Role** : table des rôles
- **AppSettings** : identité de l'exploitant et état d'installation
- **Activity** : activité proposée
- **Spot** : lieu
- **Session** : créneau d'une activité
- **CustomerSession** : réservation d'un client
- **EventCalendar** : lien session ↔ événement Google
- **EmailLog / EmailTemplate** : emails
- **SessionPhoto** : métadonnées des photos

## Authentification

- Connexion par email / mot de passe
- Session JWT NextAuth, avec `roleCode`
- `src/proxy.ts` redirige vers `/` si `/dashboard` est demandé sans jeton
- Les pages paramètres, RGPD et équipe sont réservées au gérant
- Le menu du tableau de bord ne montre que les écrans métier ; l'administration s'ouvre depuis le Menu
- Tant que l'application n'est pas installée, `/install` collecte l'identité de l'exploitant

## Intégrations

- **Google Calendar** : OAuth + synchronisation des sessions
- **SMTP** : envoi via Nodemailer
- **API externe** : consommée par le site marchand, protégée par `NEXT_API_OUT_SERVICES`
