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

Hooks : `pre("save")`, `pre("findOneAndUpdate")`, `post("find")`, `post("findOne")`.

## Activity

Activité proposée : nom, description, tarifs demi-journée / journée, âges, capacités, durée, équipement.

## Spot

Lieu : nom, description, activités pratiquées, photo, GPS, points de rendez-vous.

## Session

Créneau : statut, date, horaires, activité, spot, places, formule, durée.

## CustomerSession

Réservation.

Chiffrés : `last_name`, `first_names`, `email`, `phone`, `people_list.size`, `people_list.weight`.

Champs RGPD : `privacyAcceptedAt`, `privacyPolicyVersion`, `anonymizedAt`.

## EventCalendar

Lien `sessionId` ↔ `eventId` Google.

## EmailTemplate / EmailLog

Modèles d'emails par scénario, et journal des envois.

## GdprRequest / GdprAuditLog

Demandes d'exercice de droits et journal d'audit des actions RGPD.

## SessionPhoto

Métadonnées d'une photo : URL, type, dates d'upload, d'expiration (3 mois) et de suppression.
