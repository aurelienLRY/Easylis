# Suivi des interventions

Chaque action sur une session ou une réservation est enregistrée. L'écran affiche qui s'en est occupé, sans empêcher un autre membre d'intervenir ensuite.

## Journal

La collection `InterventionLog` conserve :

| Champ | Rôle |
|---|---|
| `targetType` | `session` ou `booking` |
| `targetId` | Identifiant de la fiche |
| `sessionId` | Session concernée |
| `action` | `created`, `updated`, `validated`, `canceled`, `archived`, `deleted` |
| `actorType` | `user` ou `website` |
| `actorUserId` | Compte staff, vide pour le site web |

Les sessions et réservations gardent aussi `handledByUserId` et `handledBySource` pour afficher le responsable actuel.

## Pastille

En haut à gauche de la carte session, et dans les tableaux de réservations :

- photo du compte, si elle a été déposée
- sinon les initiales en grand
- logo de la société si la demande vient du site web

Le survol indique le nom, ou « Demande reçue par le site web ».

## Migration

Au premier chargement des sessions, l'application reprend les anciennes réservations `ByWeb`. En local :

```bash
npm run db:migrate-interventions
```

Le script refuse une URI Mongo distante.

## Emails automatiques

Les paramètres exposent l'**email de la société** et le **contact public**. Le pied des emails utilise toujours ces deux valeurs. La signature peut afficher le prénom et le nom de la personne, jamais son email ni son téléphone personnels.
