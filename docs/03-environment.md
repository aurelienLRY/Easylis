# Variables d'environnement

Ne jamais commiter `.env`, `.env.local` ou un fichier contenant des secrets.

Les modèles versionnés sont :

- `exemple.env` : développement / production
- `.env.test.example` : environnement de test

## Obligatoires

| Variable | Rôle |
|---|---|
| `NEXTAUTH_URL` | URL publique de l'app, avec schéma (`http://localhost:3000` en local) |
| `NEXTAUTH_SECRET` | Secret JWT NextAuth. `AUTH_SECRET` est accepté en repli |
| `MONGODB_URI` | Connexion MongoDB. En local : `mongodb://127.0.0.1:27017/easylis_dev`. En production : URI Atlas de l'hébergeur |
| `ENCRYPTION_KEY` | Clé de chiffrement des données personnelles |
| `NEXT_API_OUT_SERVICES` | Jeton des API externes |
| `SMTP_*` | Envoi d'emails |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth Calendar |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Notifications push. Si elles manquent, l'application les crée et les conserve en base |

## Photos

| Variable | Rôle |
|---|---|
| `PHOTO_STORAGE_API_URL` | API de stockage des fichiers |
| `MERCHANT_PHOTO_BASE_URL` | Site marchand qui affiche la galerie |
| `PHOTO_SHARE_LINK_SECRET` | Signature des liens de partage |

## Stockage fichiers

| Variable | Rôle |
|---|---|
| `STORAGE_DIR` | Dossier des avatars et du logo, hors `public`. Défaut : `./storage`. En production, volume persistant. Une copie est aussi conservée en base |

## RGPD

L'identité légale se saisit à l'installation puis dans les paramètres. Les variables ci-dessous ne servent que de repli.

| Variable | Rôle |
|---|---|
| `RGPD_CONTROLLER_NAME` | Repli du nom du responsable de traitement |
| `RGPD_CONTROLLER_EMAIL` | Repli du contact confidentialité |
| `RGPD_CONTROLLER_ADDRESS` | Repli de l'adresse |
| `RGPD_CONTROLLER_SIRET` | Repli du SIRET |
| `RGPD_DPO_EMAIL` | Repli du référent données |

## CORS

`ALLOWED_ORIGINS` liste les origines autorisées, séparées par des virgules.

## Bonnes pratiques

1. Générer `NEXTAUTH_SECRET` et `ENCRYPTION_KEY` avec des valeurs fortes
2. Utiliser une base distincte pour le test
3. Injecter les secrets au **runtime** (Coolify / GitHub Secrets), pas dans l'image Docker
4. Après un changement SMTP, envoyer un email de test
