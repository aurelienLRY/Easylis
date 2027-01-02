# Statistiques du dashboard

Les panneaux du dashboard agrègent les sessions non archivées. Les réservations annulées sont exclues du chiffre d'affaires et du nombre de clients.

## Panneaux

| Panneau | Contenu |
|---|---|
| Réalisées / Prévisionnelles de l'année | CA, sessions et clients par mois |
| Réalisées / Prévisionnelles du mois | CA, sessions et clients par jour |
| Lieux les plus fréquentés | Sessions par lieu, année en cours |
| Activités les plus populaires | Sessions et CA par activité, année en cours |

L'interrupteur déjà présent bascule entre la période réalisée (année ou mois en cours) et la vue prévisionnelle.

## Comparaison avec les années précédentes

Chaque panneau **année**, **mois** et **lieux** propose deux interrupteurs :

- **Comparer N-1** (année précédente)
- **Comparer N-2**

Les séries comparées s'affichent en **pointillés**, avec une couleur par année :

- N-1 : tirets ambre / rose
- N-2 : pointillés gris

Sur l'année, janvier 2027 se compare à janvier 2026 et janvier 2025. Sur le mois, le 4 janvier 2027 se compare au 4 janvier des deux années précédentes. Sur les lieux, le camembert de l'année en cours devient un histogramme groupé.

Les totaux affichés en haut des panneaux restent ceux de la période en cours. La comparaison sert uniquement à lire l'écart sur le graphique.

## Calcul

Les fonctions pures vivent dans `src/utils/statsCompare.utils.ts` :

- `buildYearlyComparisonSeries`
- `buildMonthlyComparisonSeries`
- `buildSpotYearComparison`
- `calculateChartSessionMetrics`
- `sumStatsChartPoints`
- `shiftDateByYears`

Le 29 février d'une année bissextile n'a pas d'équivalent en N-1 ou N-2 : ce jour reste à zéro pour l'année comparée.

## Données locales de démonstration

`npm run dev:seed` crée, en plus des sessions 2027 :

- 6 sessions en 2026
- 4 sessions en 2025

Ces sessions permettent de cocher N-1 et N-2 et de voir des courbes distinctes. Voir [Base de données locale](./15-local-database.md).

## Tests

```bash
npm test
```

Le fichier `tests/unit/statsCompare.utils.test.ts` vérifie l'alignement des mois, des jours, le refus du 29 février, et le classement des lieux sur trois années.
