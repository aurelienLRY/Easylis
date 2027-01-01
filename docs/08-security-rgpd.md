# Sécurité et RGPD

Ce document décrit les mesures techniques en place. Il ne remplace pas un avis juridique ni une validation par le responsable de traitement.

## Responsable de traitement

Identité configurable :

- `RGPD_CONTROLLER_NAME`
- `RGPD_CONTROLLER_EMAIL`
- `RGPD_CONTROLLER_ADDRESS`
- `RGPD_CONTROLLER_SIRET`
- `RGPD_DPO_EMAIL`

Pages publiques : `/confidentialite`, `/mentions-legales`, `/cookies`, `/donnees-personnelles`.

## Registre simplifié des traitements

| Traitement | Personnes | Données | Base | Durée |
|---|---|---|---|---|
| Réservations | Clients | Identité, contact, taille, poids, montants | Contrat | Identité 3 ans après la session, puis anonymisation ; montants conservés |
| Comptes back-office | Personnel | Identité, email, téléphone, jetons Google | Contrat / intérêt légitime | Durée du compte |
| Emails | Clients | Destinataire, contenu | Contrat | 12 mois |
| Photos | Clients | Images de session | Contrat | 3 mois |
| Demandes RGPD | Toute personne | Email, type, message | Obligation légale | 3 ans après clôture |

## Mesures techniques

- Mots de passe bcrypt
- Session JWT, dashboard protégé
- Chiffrement : identité client, taille/poids, journaux d'emails, jetons Google
- Création de compte historique `/api/auth/signup` protégée par jeton
- Envoi d'email `/api/services/email/send` réservé au personnel connecté
- Journal d'audit des actions RGPD
- Bandeau cookies limité aux cookies nécessaires

## Droits des personnes

Le formulaire public crée une demande suivie dans `/dashboard/rgpd`.

Le back-office peut :

- suivre les demandes et leur échéance à 30 jours
- exporter le dossier d'une personne
- anonymiser une personne
- lancer la politique de conservation

## Points restant à la charge de l'exploitant

- Compléter SIRET, adresse et contacts réels
- Signer les contrats de sous-traitance (Atlas, SMTP, Google, stockage photos)
- Informer le site marchand pour envoyer `privacyAccepted: true`
- Vérifier les mentions avec un conseil juridique
- Traiter chaque demande dans le délai légal
