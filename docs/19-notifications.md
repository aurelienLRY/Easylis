# Notifications de réservation

Quand le site marchand envoie une demande de réservation, Easylis prévient l'équipe : une réservation est en attente.

## Qui est prévenu

La notification est générale. Le gérant et les salariés peuvent la recevoir, pour que la personne présente traite la demande.

Le super admin, ou compte développeur, n'est pas destinataire. Aujourd'hui les rôles d'exploitation sont `GERANT` et `SALARIE`.

## Plusieurs navigateurs

Un même compte peut ouvrir Easylis sur un ordinateur et sur un téléphone. Chaque navigateur s'enregistre séparément.

La collection `pushsubscriptions` retient :

| Champ | Rôle |
|---|---|
| `userId` | Compte destinataire |
| `endpoint` | Identifiant unique du navigateur |
| `keys` | Clés Web Push de cet appareil |
| `userAgent` | Indication de l'appareil, pour le diagnostic |

À l'envoi, le serveur lit les `userId` éligibles, puis pousse vers tous leurs navigateurs enregistrés.

## Activation

Si cet appareil n'est pas encore abonné, un bandeau demande s'il faut activer les notifications. **Refuser** masque le bandeau. La cloche du Menu reste disponible ensuite, à côté du thème sombre / clair, pour activer ou couper ce navigateur. La déconnexion retire l'appareil courant.

Sur iPhone, le navigateur n'accepte les notifications Web Push que si l'application a été ajoutée à l'écran d'accueil.

## Configuration

Les clés VAPID peuvent se placer dans l'environnement du serveur :

- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT`

Génération : `npx web-push generate-vapid-keys`.

En local, `npm run vapid:ensure` ajoute les clés si elles manquent, sans les afficher.

Si l'hébergeur n'a pas encore ces variables, l'application crée les clés au premier accès et les conserve chiffrées dans `pushconfigs`. La cloche du Menu reste visible pour le gérant et les salariés.

`GET /api/notifications` indique si le compte est éligible et combien d'appareils sont enregistrés. `POST` enregistre le navigateur. `DELETE` le retire.

L'échec d'une notification n'annule pas la réservation.
