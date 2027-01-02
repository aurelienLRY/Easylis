# Exploitation RGPD

## Suivi quotidien

La page `/dashboard/rgpd` affiche une introduction et, sous chaque outil, un encart **À quoi ça sert ?**.

1. Ouvrir le **Menu**, puis **Suivi de mes données** (`/dashboard/rgpd`)
2. Traiter les demandes ouvertes avant l'échéance
3. Vérifier les réservations sans consentement tracé
4. Consulter le journal d'audit

## Droits

- Accès / portabilité : exporter depuis le tableau de bord, puis transmettre le JSON à la personne
- Rectification : corriger la fiche client
- Effacement : anonymiser depuis le tableau de bord
- Opposition : enregistrer et clôturer la demande, puis cesser le traitement non obligatoire

## Conservation

Le bouton **Lancer la politique de conservation** :

- anonymise les réservations de plus de 3 ans
- supprime les journaux d'emails de plus de 12 mois
- supprime les demandes RGPD closes de plus de 3 ans

Les photos restent gérées par leur expiration à 3 mois.

## Site marchand

Lors d'une réservation web, envoyer :

```json
{
  "privacyAccepted": true
}
```

Sans ce champ, la réservation est acceptée pour ne pas casser l'existant, mais elle apparaît dans le compteur « sans consentement tracé ».
