# Wiki Easylis

Documentation interne du projet **Easylis**. Cette base sert de wiki : elle vit dans le dépôt, donc elle suit les branches et les revues de code.

Le wiki GitHub natif (`https://github.com/aurelienLRY/Easylis/wiki`) se synchronise avec `npm run wiki:publish`.

## Sommaire

1. [Démarrage](./01-getting-started.md)
2. [Architecture](./02-architecture.md)
3. [Variables d'environnement](./03-environment.md)
4. [Environnement de test](./04-test-environment.md)
5. [Workflow Git](./05-git-workflow.md)
6. [CI/CD](./06-ci-cd.md)
7. [API](./07-api.md)
8. [Sécurité et RGPD](./08-security-rgpd.md)
9. [Modules et fonctions publiques](./09-modules.md)
10. [Modèles de données](./10-models.md)
11. [Catalogue des fonctions](./11-functions.md)
12. [Contribuer](./12-contributing.md)
13. [Exploitation RGPD](./13-rgpd-operations.md)
14. [Installation, paramètres et rôles](./14-install-settings.md)
15. [Base de données locale](./15-local-database.md)
16. [Statistiques du dashboard](./16-dashboard-stats.md)
17. [Suivi des interventions](./17-intervention-tracking.md)
18. [Tuto des nouveautés](./18-product-tour.md)
19. [Notifications de réservation](./19-notifications.md)

## Branches

| Branche | Rôle |
|---|---|
| `STAGING` | Intégration des features |
| `PRE-PRODUCTION` | Recette avant mise en production |
| `PRODUCTION` | Branche principale / production |

Flux : **feature → STAGING → PRE-PRODUCTION → PRODUCTION**.

## État actuel

- Application : Next.js 16, React 19, MongoDB / Mongoose
- Version applicative : voir `package.json`
- Les tests automatisés se lancent avec `npm test`
