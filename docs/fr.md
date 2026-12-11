# Wekiwi

L'offre indexée de Wekiwi suit le marché de gros de l'électricité mois par mois. Cette intégration expose le prix du kWh du mois en cours et du mois suivant, à partir d'un calendrier mensuel.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Wekiwi** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Dans l'onglet **Configuration**, remplissez **Calendrier des prix mensuels** : une entrée `AAAA-MM=prix` par mois, en euros par kWh, séparées par des points-virgules (par exemple `2026-01=0.1523;2026-02=0.1480`). La virgule décimale est acceptée. Recopiez les prix de votre contrat ou de vos factures Wekiwi. Le bouton **Vérifier le calendrier** valide les entrées.

Le calendrier se saisit à la main : aucun compte Wekiwi n'est nécessaire et aucune donnée ne quitte votre maison. L'intégration est réservée à la France.

## Utilisation

Ajoutez l'appareil **Prix mensuel Wekiwi** depuis l'onglet Découverte. Il a deux capteurs, _Prix du mois en cours_ et _Prix du mois suivant_ (€/kWh), avec historique. Gladys vérifie chaque minute : un nouveau mois est pris en compte juste après minuit. Un mois absent du calendrier ne publie rien : ajoutez-le à temps.

## Scènes et tableaux de bord

- **Déclencheur** _Prix mensuel modifié_ : émis au changement de mois quand le prix diffère, avec les variables `price`, `previous_price`, `month` et `direction` (filtre hausse ou baisse). Il n'est pas émis juste après un redémarrage.
- **Action** _Actualiser les prix_ : relit le calendrier et publie les prix ; renvoie `price` (-1 si inconnu) et `month`.
- **Widget** _Prix Wekiwi_ : prix du mois en cours et du suivant, état du calendrier et bouton d'actualisation.

Une question ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-wekiwi/issues).
