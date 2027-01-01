# Sécurité et RGPD

Ce document décrit l'état actuel. Ce n'est **pas** une attestation de conformité RGPD.

## Chiffrement en base

Les hooks Mongoose chiffrent / déchiffrent certaines données personnelles via `ENCRYPTION_KEY`.

### CustomerSession

Chiffrés : `last_name`, `first_names`, `email`, `phone`.

Non chiffrés : `people_list` (taille, poids), montants, statuts.

### User

Chiffrés : `firstName`, `lastName`, `phone`.

Non chiffrés : `email`, `username`, tokens Google.

## Authentification

- Mots de passe hashés avec bcrypt
- Session JWT NextAuth
- Dashboard protégé par `src/proxy.ts`

## Points d'attention RGPD

À traiter dans un chantier dédié :

- politique de confidentialité et mentions légales
- base légale / consentement
- droit d'accès, rectification, suppression
- durée de conservation (les photos ont déjà une rétention de 3 mois)
- journalisation des emails contenant des données personnelles
- sous-traitants : MongoDB Atlas, Google, SMTP, stockage photos

## Secrets

Les secrets restent hors Git. La CI utilise uniquement des valeurs factices.

## Dépendances

`npm audit` doit rester à 0 vulnérabilité connue avant une mise en production. Les overrides npm du `package.json` forcent certains paquets transitifs.
