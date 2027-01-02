# Tuto des nouveautés

À la première visite du dashboard, un parcours guidé présente les changements récents. L'écran est assombri, sauf l'élément concerné, avec une flèche et un court texte.

## Parcours

1. Présentation
2. Le **Menu** en haut à droite
3. Le contenu du Menu
4. La cloche des notifications, à côté du thème
5. La pastille du responsable sur une session
6. Le suivi dans Réservations
7. Le suivi dans Mes clients
8. La comparaison des statistiques N-1 / N-2
9. Pour le gérant : l'email et le téléphone de la société dans les paramètres

**Suivant** avance. **Passer** ou la touche Échap ferment le tuto. Dans les deux cas, la lecture est enregistrée.

## Enregistrement

Le champ `completedTutorials` du compte conserve l'identifiant `nouveautes-2027-01`. Le tuto ne se relance plus tout seul, y compris depuis un autre navigateur.

`GET /api/tutorial` lit l'état. `POST /api/tutorial` marque le tuto comme vu.

**Revoir le tuto**, dans le Menu, relance le parcours sans effacer l'enregistrement.

Une prochaine vague de nouveautés pourra utiliser un nouvel identifiant, pour ne montrer que les comptes qui ne l'ont pas encore vue.
