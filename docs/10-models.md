# Modèles de données

Les modèles Mongoose vivent dans `src/libs/database/models`.

## User

Compte back-office.

| Champ | Notes |
|---|---|
| `email` | Unique, non chiffré |
| `password` | Hash bcrypt |
| `username` | Identifiant affiché |
| `firstName`, `lastName`, `phone` | Chiffrés à l'écriture, déchiffrés à la lecture |
| `calendar`, `tokenCalendar`, `tokenRefreshCalendar` | Intégration Google |
| `role`, `roleCode` | Rôle `GERANT` ou `SALARIE` |
| `completedTutorials` | Identifiants des tutos déjà vus |

Hooks : `pre("save")`, `pre("findOneAndUpdate")`, `post("find")`, `post("findOne")`.

## Activity

Activité proposée : nom, description, tarifs demi-journée / journée, âges, capacités, durée, équipement.

## Spot

Lieu : nom, description, activités pratiquées, photo, GPS, points de rendez-vous.

## Session

Créneau : statut, date, horaires, activité, spot, places, formule, durée. `handledByUserId` et `handledBySource` indiquent qui s'en occupe.

## CustomerSession

Réservation.

Chiffrés : `last_name`, `first_names`, `email`, `phone`, `people_list.size`, `people_list.weight`.

Champs RGPD : `privacyAcceptedAt`, `privacyPolicyVersion`, `anonymizedAt`.

Suivi : `handledByUserId`, `handledBySource` (`user` ou `website`).

## EventCalendar

Lien `sessionId` ↔ `eventId` Google.

## EmailTemplate / EmailLog

Modèles d'emails par scénario, et journal des envois.

## GdprRequest / GdprAuditLog

Demandes d'exercice de droits et journal d'audit des actions RGPD.

## Role

Table des rôles back-office : `GERANT`, `SALARIE`.

## AppSettings

Document unique (`key: "app"`).

| Champ | Notes |
|---|---|
| `installed` | Première installation terminée |
| `brandName` | Nom du logiciel, conservé pour Easylis |
| `companyName` | Nom de la société affiché dans l'en-tête |
| `companyName`, `address`, `siret`, `email`, `phone` | Identité de l'exploitant. L'email et le téléphone sont le contact public des emails |
| `dpoEmail` | Référent données |
| `logoPath` | Chemin relatif dans le stockage, ex. `branding/logo.webp` |

## InterventionLog

Journal des interventions sur une session ou une réservation. Voir [Suivi des interventions](./17-intervention-tracking.md).

## MediaFile

Copie durable d'un avatar ou du logo. `relativePath` reprend le chemin `avatars/...` ou `branding/...`. Le fichier binaire reste disponible si le disque local disparaît.

## PushConfig

Clés VAPID de l'instance. Utilisées seulement si l'environnement du serveur ne les fournit pas. La clé privée est chiffrée.

## PushSubscription

Navigateur enregistré pour les notifications. `userId` désigne le compte, `endpoint` désigne l'appareil. Un compte peut avoir un ordinateur et un téléphone. Voir [Notifications de réservation](./19-notifications.md).

## SessionPhoto

Métadonnées d'une photo : URL, type, dates d'upload, d'expiration (3 mois) et de suppression.
