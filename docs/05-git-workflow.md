# Workflow Git

## Branches longues

| Branche | Usage |
|---|---|
| `STAGING` | Première intégration |
| `PRE-PRODUCTION` | Recette |
| `PRODUCTION` | Production, branche par défaut |

## Flux

```
feature/ma-fonctionnalite
        ↓  Pull Request
     STAGING
        ↓  Pull Request
  PRE-PRODUCTION
        ↓  Pull Request
    PRODUCTION
```

## Règles

1. On ne pousse pas directement sur `STAGING`, `PRE-PRODUCTION` ni `PRODUCTION`
2. Une feature part de `STAGING`
3. `PRE-PRODUCTION` ne reçoit que `STAGING`
4. `PRODUCTION` ne reçoit que `PRE-PRODUCTION`
5. Les secrets ne sont jamais commités
6. Une PR ne se merge que si la CI est verte : types, tests, lint et build
7. `PRODUCTION` n'accepte une PR que si ces contrôles ont réussi sur la branche à merger

Les rulesets GitHub `Protection STAGING`, `Protection PRE-PRODUCTION` et `Protection PRODUCTION` appliquent ces règles.

## Nommage des branches de travail

- `feat/...` nouvelle fonctionnalité
- `fix/...` correction
- `chore/...` outillage, CI, doc
- `docs/...` documentation seule

## Exemple

```bash
git checkout STAGING
git pull
git checkout -b feat/sync-calendrier-futur
# ... travail ...
git push -u origin feat/sync-calendrier-futur
# ouvrir une PR vers STAGING
```
