# Contribuer

## Avant de coder

1. Partir de `STAGING`
2. Créer une branche `feat/`, `fix/`, `chore/` ou `docs/`
3. Lire [Workflow Git](./05-git-workflow.md)

## Qualité locale

```bash
npm run ts-check
npm test
npm run lint
npm run build
```

## Documentation

Toute évolution durable se documente dans `docs/`, avec un commentaire sur chaque fonction exportée. `npm run wiki:publish` recopie ces pages vers le wiki GitHub. Les nouveautés récentes sont décrites dans le suivi des interventions, le tuto et les notifications.

## Pull requests

- Cible : `STAGING` pour une feature
- Décrire le besoin, le changement et le plan de test
- Ne jamais inclure de secret
