# Mallow for DVHE

Une refonte personnelle et non officielle du portail étudiant De Vinci (my.devinci.fr), sous forme d’extension de navigateur. Elle n’est ni réalisée ni approuvée par De Vinci Higher Education.

[English version](README.md) · Documentation complète : [extension/README.fr.md](extension/README.fr.md)

## Installation

> **Firefox ou Zen ?** Mallow for DVHE est disponible directement sur Modules complémentaires Firefox : **[l’installer depuis addons.mozilla.org](https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/)**. Firefox l’installe pour de bon et la met à jour tout seul. Les téléchargements sur GitHub ne servent que pour Chrome et les autres navigateurs Chromium (et Safari).

Pour Chrome et les autres, téléchargez la dernière version sur la page **[Releases](https://github.com/WooDPlank06/Mallow-for-DVHE/releases/latest)**.

| Navigateur | Installation | Mises à jour |
|---|---|---|
| **Chrome, Edge, Brave, Opera, Vivaldi, Arc** sur Mac, avec Homebrew | `brew install WooDPlank06/mallow-for-dvhe/better-portal-dvhe`, puis `better-portal-dvhe setup` (voir plus bas) | Toutes seules, avec `better-portal-dvhe autoupdate on` |
| **Chrome, Edge, Brave, Opera, Vivaldi, Arc** sans Homebrew | Décompressez `Mallow-for-DVHE.zip`, puis le zip `-chrome` qu’il contient, et chargez ce dossier : `chrome://extensions` → *Mode développeur* → *Charger l’extension non empaquetée* | L’extension vous prévient quand une nouvelle version sort et la télécharge ; le programme de mise à jour de son dossier l’installe |
| **Firefox, Zen** | **[Ajoutez-la depuis addons.mozilla.org](https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/)** (pas depuis ce dépôt) | Toutes seules, via addons.mozilla.org |
| **Safari** | Chargez la version Chrome, puis lancez `Make Safari app.command` dans son dossier (Xcode nécessaire) | Mettez le dossier à jour, puis relancez le script |

### Avec Homebrew (Mac)

```bash
brew install WooDPlank06/mallow-for-dvhe/better-portal-dvhe
```

Indiquez ensuite le dossier utilisé par votre navigateur :

- **Vous utilisez déjà l’extension :** donnez son dossier actuel, pour garder toutes vos données (réglages, résumés IA, événements, sauvegarde du jeu) :
  ```bash
  better-portal-dvhe setup "/chemin/vers/le/dossier/de/l-extension"
  ```
  (Sur `chrome://extensions`, *Détails* indique le dossier à côté de *Chargée depuis*.)
- **Nouvelle installation :** `better-portal-dvhe setup` crée un dossier dans *Application Support* et explique comment le charger une fois.

Puis, pour des mises à jour sans rien faire :

```bash
better-portal-dvhe autoupdate on      # chaque lundi à 9:07 ; 'better-portal-dvhe update' à tout moment pour plus tôt
```

Autres commandes : `better-portal-dvhe update` (maintenant), `better-portal-dvhe status`, `better-portal-dvhe autoupdate off`. Après un simple `brew upgrade`, lancez `better-portal-dvhe sync`.

**Ne supprimez pas l’extension de votre navigateur pour la mettre à jour** : cela efface ses données.

## Créer votre propre pack Funky

Les fonds d’écran Funky sont dans un fichier séparé, vous pouvez donc faire le vôtre avec vos images :

1. Ouvrez [`funky-pack-maker/index.html`](funky-pack-maker/index.html) ([en ligne](https://woodplank06.github.io/Mallow-for-DVHE/funky-pack-maker/), ou téléchargez-le puis double-cliquez dessus).
2. Ajoutez vos images (JPEG, PNG, WebP ou GIF animé, jusqu’à 24), nommez-les et choisissez leur cadrage.
3. Cliquez sur **Télécharger le pack** pour obtenir `Better-Portal-DVHE-Funky-pack.bpwall`.
4. Dans l’extension : **Paramètres → Fond d’écran → Funky → Ajouter le pack Funky**.

La page fonctionne entièrement dans votre navigateur : vos images ne sont jamais envoyées. Vous pouvez aussi y ouvrir un pack existant pour renommer, ajouter ou retirer des images. N’utilisez que des images que vous avez faites ou que vous avez le droit de partager.

## Sécurité et confidentialité

- Chaque version est signée avec la clé privée du développeur, qui ne quitte jamais son ordinateur. Homebrew, les scripts de mise à jour et l’outil de publication vérifient cette signature avant toute installation : une version modifiée par quelqu’un d’autre est refusée.
- La version Firefox est vérifiée et signée par Mozilla et vient d’addons.mozilla.org, pas de ce dépôt.
- Une fois par semaine, l’extension télécharge [`latest.json`](latest.json) depuis ce dépôt pour savoir s’il y a une nouvelle version (désactivable dans *Paramètres → Mettre à jour l’extension*). Rien sur vous n’est envoyé ; GitHub voit votre adresse IP, comme n’importe quel site.
- Vos données du portail restent dans votre navigateur.

## Licence

Le code propre à Mallow for DVHE est sous [licence MIT](LICENSE). Il inclut des composants tiers sous leurs propres licences (WebLLM et Apache TVM sous Apache 2.0, les polices Inter et Space Grotesk sous SIL Open Font License, et quelques petites bibliothèques) : voir [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt). La licence ne couvre pas le nom ni les logos De Vinci, qui appartiennent à De Vinci Higher Education.
