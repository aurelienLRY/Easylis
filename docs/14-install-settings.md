# Installation, paramètres et rôles

Cette page décrit le déploiement d'une instance Easylis chez un nouvel exploitant : première saisie, paramètres, rôles et stockage des images.

## Objectif

Le logiciel ne fige plus l'identité d'un client. SIRET, adresse, raison sociale, contacts et logo se saisissent à l'installation, puis restent modifiables. La même application peut donc être déployée pour un autre exploitant sans modifier le code.

## Première installation

Tant qu'aucun compte n'existe et que `AppSettings.installed` est faux, le navigateur redirige vers `/install`.

L'assistant demande :

| Champ | Usage |
|---|---|
| Nom de la société | Affiché dans l'en-tête, les mentions légales et les emails |
| Adresse | Mentions légales |
| SIRET | Mentions légales |
| Email de la société | Contact public, toujours repris dans les emails |
| Contact public | Téléphone de la société, repris dans les emails |
| Email du référent données | Politique de confidentialité |
| Compte gérant | Identifiant, email, nom, mot de passe (8 caractères minimum) |

`POST /api/install` crée le compte `GERANT`, enregistre `AppSettings` et marque l'application comme installée.

Une seconde tentative répond `409`.

### Déploiement déjà en service

Si des comptes existent déjà, l'application est considérée comme installée. `ensureUserRoles` attribue :

- `GERANT` au premier compte, s'il n'existe encore aucun gérant
- `SALARIE` aux autres comptes

## Paramètres

Le gérant retrouve ces informations dans `/dashboard/setting`. Le nom de la société et le logo se changent ici. L'en-tête affiche le nom de la société, puis en dessous **Easylis, logiciel d'aide à la planification**, en plus petit et en italique. Le pied de page conserve **Easylis**, nom du logiciel. Chaque écran d'administration (paramètres, équipe, RGPD) commence par une introduction, et chaque bloc a un encart **À quoi ça sert ?**.

Le menu du tableau de bord ne contient que les écrans métier : Dashboard, Sessions, Réservations, Emails, Mes clients, Lieux, Activités. Le **Menu** en haut à droite donne accès à **Gérer mon compte**, et pour le gérant à **Paramètres de l'application**, **Gérer mes équipes** et **Suivi de mes données**.

- `GET / PUT /api/settings` : lecture et mise à jour, gérant uniquement
- `POST /api/settings/logo` : dépôt du logo hors `public`
- `GET /api/settings/backup` : archive ZIP de toute la base et des fichiers locaux
- `GET /api/settings/export` : export JSON lisible, sans mots de passe ni jetons Google

Les variables `RGPD_CONTROLLER_*` ne servent plus que de repli avant la première saisie. Voir [Variables d'environnement](./03-environment.md).

## Rôles

La table `Role` contient les libellés. Le champ `User.roleCode` sert à l'autorisation.

| Code | Libellé | Accès |
|---|---|---|
| `GERANT` | Gérant | Paramètres, équipe, RGPD, exploitation |
| `SALARIE` | Salarié | Exploitation quotidienne |

Le gérant gère l'équipe dans `/dashboard/staff`, accessible depuis le Menu via **Gérer mes équipes**. L'écran explique la différence entre gérant et salarié, puis le rôle de chaque bloc :

- `GET /api/roles` : table des rôles
- `GET / POST /api/staff` : liste et création de comptes
- `PATCH /api/staff/:id` : changement de rôle

Le proxy redirige hors de `/dashboard/setting`, `/dashboard/rgpd` et `/dashboard/staff` tout compte dont le rôle n'est pas `GERANT`. Les API RGPD, paramètres et équipe exigent `GERANT`. Un salarié ne voit pas ces liens dans le Menu.

## Images hors `public`

Les avatars et le logo ne sont plus écrits dans `public/`.

| Élément | Dossier | Restitution |
|---|---|---|
| Logo | `storage/branding/` | `/api/media/branding/...`, public |
| Avatar | `storage/avatars/` | `/api/media/avatars/...`, session obligatoire |

`STORAGE_DIR` permet de pointer vers un volume persistant. Sans cette variable, le dossier `storage/` à la racine du projet est utilisé.

Chaque fichier est aussi copié dans la collection `mediafiles`. Si le disque est vidé au redéploiement, `/api/media/*` relit la base et réécrit le fichier local. Un rechargement de page ne doit donc plus faire disparaître le logo ni les avatars.

`/api/media/*` refuse toute traversée de répertoire (`..`) et n'accepte que les préfixes `avatars/` et `branding/`. Le service worker ne met pas ces URL en cache, même si elles se terminent par `.webp`.

Les photos de session restent gérées par l'API de stockage externe déjà en place.

## Pages concernées

- `/install` : assistant de première installation
- `/dashboard/setting` : paramètres
- `/dashboard/staff` : équipe
- `/mentions-legales`, `/confidentialite` : identité issue des paramètres
- en-tête : nom et logo de la société, puis en dessous, plus petit et en italique, « Easylis, logiciel d'aide à la planification »
- pied de page : Easylis
- emails : raison sociale, email et téléphone de la société ; signature avec prénom et nom

## Tests associés

```bash
npm test
```

Fichiers :

- `tests/unit/storage.paths.test.ts`
- `tests/unit/storage.media.test.ts`
- `tests/integration/install-settings.test.ts`
- `tests/integration/install-api.test.ts`
- `tests/integration/media-api.test.ts`
- `tests/integration/settings-staff-api.test.ts`
- `tests/integration/backup-api.test.ts`
- `tests/unit/handler.utils.test.ts`
- `tests/unit/email.branding.test.ts`
- `tests/integration/intervention-tracking.test.ts`
- `tests/unit/backup.zip.test.ts`
- `tests/integration/avatar-storage.test.ts`

## Production

1. Monter un volume persistant et renseigner `STORAGE_DIR` ; la copie en base reste le filet si le disque est éphémère
2. Ouvrir l'application sur une base vide
3. Terminer `/install`
4. Vérifier `/mentions-legales` et l'upload d'un avatar
