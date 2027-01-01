# Variables d'environnement

Ne jamais commiter `.env`, `.env.local` ou un fichier contenant des secrets.

Les modèles versionnés sont :

- `exemple.env` : développement / production
- `.env.test.example` : environnement de test

## Obligatoires

| Variable | Rôle |
|---|---|
| `NEXTAUTH_URL` | URL publique de l'app |
| `NEXTAUTH_SECRET` | Secret JWT NextAuth |
| `MONGODB_URI` | Connexion MongoDB |
| `ENCRYPTION_KEY` | Clé de chiffrement des données personnelles |
| `NEXT_API_OUT_SERVICES` | Jeton des API externes |
| `SMTP_*` | Envoi d'emails |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth Calendar |

## Photos

| Variable | Rôle |
|---|---|
| `PHOTO_STORAGE_API_URL` | API de stockage des fichiers |
| `MERCHANT_PHOTO_BASE_URL` | Site marchand qui affiche la galerie |
| `PHOTO_SHARE_LINK_SECRET` | Signature des liens de partage |

## RGPD

| Variable | Rôle |
|---|---|
| `RGPD_CONTROLLER_NAME` | Nom du responsable de traitement |
| `RGPD_CONTROLLER_EMAIL` | Contact confidentialité |
| `RGPD_CONTROLLER_ADDRESS` | Adresse |
| `RGPD_CONTROLLER_SIRET` | SIRET |
| `RGPD_DPO_EMAIL` | Référent données |

## CORS

`ALLOWED_ORIGINS` liste les origines autorisées, séparées par des virgules.

## Bonnes pratiques

1. Générer `NEXTAUTH_SECRET` et `ENCRYPTION_KEY` avec des valeurs fortes
2. Utiliser une base distincte pour le test
3. Injecter les secrets au **runtime** (Coolify / GitHub Secrets), pas dans l'image Docker
4. Après un changement SMTP, envoyer un email de test
