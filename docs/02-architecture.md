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
```

## Dossiers principaux

| Chemin | Rôle |
|---|---|
| `src/app` | Pages, layouts, routes API |
| `src/components` | UI (formulaires, cartes, graphiques, modules) |
| `src/libs/ServerAction` | Actions serveur métier |
| `src/libs/database` | Connexion Mongo et modèles Mongoose |
| `src/services` | Mailer, Google Calendar |
| `src/store` | États client Zustand |
| `src/hooks` | Hooks React (auth, calendrier, mailer) |
| `src/proxy.ts` | Protection `/dashboard`, CORS, token API externe |

## Données métier

- **User** : compte back-office
- **Activity** : activité proposée
- **Spot** : lieu
- **Session** : créneau d'une activité
- **CustomerSession** : réservation d'un client
- **EventCalendar** : lien session ↔ événement Google
- **EmailLog / EmailTemplate** : emails
- **SessionPhoto** : métadonnées des photos

## Authentification

- Connexion par email / mot de passe
- Session JWT NextAuth
- `src/proxy.ts` redirige vers `/` si `/dashboard` est demandé sans jeton

## Intégrations

- **Google Calendar** : OAuth + synchronisation des sessions
- **SMTP** : envoi via Nodemailer
- **API externe** : consommée par le site marchand, protégée par `NEXT_API_OUT_SERVICES`
