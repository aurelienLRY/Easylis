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

1. On ne pousse pas directement sur `PRODUCTION`
2. Une feature part de `STAGING`
3. `PRE-PRODUCTION` ne reçoit que `STAGING`
4. `PRODUCTION` ne reçoit que `PRE-PRODUCTION`
5. Les secrets ne sont jamais commités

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
