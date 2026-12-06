# Mallow for DVHE

Une extension de navigateur qui donne au portail étudiant de De Vinci Higher Education (my.devinci.fr) une interface plus claire et moderne. Elle ajoute aussi ce que le portail n’a pas : un fil d’actualités du campus construit à partir de vos communautés Viva Engage et résumé par une IA qui tourne sur votre propre ordinateur, un annuaire des associations, une page de contacts de l’école complète, et des boutons « Ajouter à Outlook ».

> Elle évolue encore : signalez tout ce qui ne marche pas.
>
> **Non officiel.** C’est un projet étudiant personnel. Il n’est ni conçu, ni approuvé, ni pris en charge par De Vinci Higher Education (DVHE), l’ESILV, l’EMLV, l’IIM ou Microsoft. Utilisez-le à vos risques ; le portail classique reste toujours à un clic.

---

## Ce qu’elle fait

- **Un nouveau look pour tout le portail.** Menus en haut, accès rapide sur le côté, 14 thèmes de couleur, un mode sombre, 50 fonds d’écran (dégradés, ciels nocturnes avec constellations, paysages et motifs, ou votre propre image) avec des encadrés en verre qui les floutent, un bandeau en 19 couleurs ou la vôtre (uni, dégradé ou verre), et une barre de recherche (touche `/`) qui trouve n’importe quelle page, cours ou document.
- **Des pages repensées.** Accueil, Calendrier (vues semaine, mois et liste), Notes (avec des moyennes pondérées par le coefficient de chaque module, repris de *Mes cours*), Présences et absences, Cours, Documents, Contacts de l’école et Offres de stage. Toutes les autres pages du portail gardent leur contenu mais prennent le nouveau design.
- **Vos propres événements dans le calendrier.** Cliquez sur **Nouvel événement** (ou sur un créneau libre de la vue semaine) pour ajouter une séance de révision, un rendez-vous ou autre chose. Vos événements ont leur propre couleur et leur filtre, se modifient ou se suppriment, et, si vous cochez la case, sont copiés dans votre calendrier Outlook. Les modifier ou les supprimer met aussi Outlook à jour. Les cours en ligne ont un contour en pointillés et une caméra.
- **Frise d’occupation des salles.** Chaque heure a la même largeur et les réservations sont colorées par école. **Trouver une salle libre** : choisissez une heure de début (8 h 15, 10 h 00, 11 h 45… ou dès qu’une salle se libère), la durée voulue, et si vous le souhaitez un bâtiment, un type de salle ou un nombre de places ; les salles libres sont listées et mises en évidence.
- **En anglais ou en français.** Toute l’extension (menus, boutons, messages, dates, descriptions des associations) suit la langue du portail. Changez-la dans *Paramètres → Langue*, ce qui change aussi la langue du portail.
- **Vos propres liens d’accès rapide.** Dans *Paramètres → Vos liens d’accès rapide*, choisissez n’importe quelle page du portail dans la liste (classée comme les menus), ou *Autre site web…* pour ajouter un lien extérieur. Ils apparaissent dans la barre de gauche sous les liens de l’école, où vous pouvez aussi les retirer.
- **Actualités du campus (menu Vie scolaire).** Chaque fil de vos communautés Viva Engage apparaît comme une seule publication.
  - Les publications longues sont résumées par une petite IA qui tourne dans votre navigateur, avec des vérifications contre les détails inventés (voir plus bas).
  - Les publications sur des événements déjà passés sont masquées.
  - Quand la même actualité est publiée en français et en anglais, seule la version dans la langue de votre portail est affichée.
- **Annonces et documents de De Vinci Learning.** *Vie scolaire → Annonces des cours* liste les fichiers, dossiers et liens ajoutés à vos cours ces 30 derniers jours, ainsi que toutes les annonces des 60 derniers jours de vos cours DVL du semestre en cours (recherche, filtre par cours, Afficher l’original, Ajouter à Outlook). Elles se mettent à jour en même temps que les Actualités du campus (chaque jour, ou avec l’un des deux boutons Actualiser). La page d’accueil montre les plus récentes (30 derniers jours) de vos cours DVL du semestre, résumées par l’IA locale comme les Actualités du campus. La première fois, un onglet en arrière-plan peut s’ouvrir quelques secondes pour vous connecter à DVL.
- **Épingler des annonces.** Le bouton d’épingle de chaque publication des Actualités du campus ou annonce de De Vinci Learning (sur leurs pages ou dans les listes de l’accueil) la place dans un encadré **Épinglé** en haut de la page d’accueil, entre le message de bienvenue et votre prochain cours, et la retire des listes en dessous. Cliquez à nouveau pour la désépingler. Les épingles sont gardées dans ce navigateur, même quand la publication quitte le fil.
- **Un accueil fait de widgets, sur une grille.** Sous le message de bienvenue, la page est une grille de cases : appuyez sur *Modifier l’accueil* pour choisir le nombre de colonnes (2 à 8), faire glisser un widget par sa poignée vers n’importe quelle case, tirer son coin pour le redimensionner (1×1 au minimum) ou le passer de ligne en colonne quand il y a la place. Les autres widgets se décalent et tout remonte vers le haut. Au clavier : les flèches déplacent, Maj + flèches redimensionnent. En plus de ceux du portail (prochain cours, actus, De Vinci Learning, cours du jour, examens, notes, absences, vos événements…), vous pouvez créer vos propres notes, listes de liens, comptes à rebours et listes de tâches. La disposition reste dans ce navigateur ; sur téléphone, les widgets s’affichent les uns sous les autres.
- **Surdéfense des croquettes**, un jeu de défense d’usine fourni dans son propre fichier, `Better-Portal-DVHE-Overkill-Kibble-Defense.bpkibble`, à ajouter dans *Paramètres → Jeux* (comme le pack Funky). Des nuisibles attaquent une usine de croquettes ; vous la défendez avec des armes nourries par une vraie chaîne de production : les fabricateurs font carreaux, obus, carburant, réfrigérant ou piles, les convoyeurs et distributeurs les transportent, et surcompresseurs et amplificateurs renforcent les armes autour d’eux, davantage en groupe. Sept types de dégâts (feu, glace, magie, perforant, contondant, explosif, normal) face à des nuisibles qui y résistent, les ignorent ou les craignent ; la magie arrive tard et ne touche que les nuisibles spectraux. Trois monnaies : chaque présence validée rapporte 5 pièces et 1 XP (une fois par cours) ; les vagues donnent un peu d’XP ; chaque manche gagnée donne un jeton patte. Jetons patte et pièces paient la recherche (bâtiments et recettes) ; XP et pièces paient l’arbre d’atelier de chaque arme, une branche à la fois, 60 % rendus en changeant. L’XP gagnée au total donne votre niveau. Zones et cartes se dévoilent une à une ; Mallow arrive tard, en chef d’atelier. Un mode dev permet de tout tester. Sans le fichier du jeu, pas de jeu, ni pièces ni XP. La progression est gardée par l’extension. L’extension ne contient que le moteur : le fichier du jeu contient le contenu, vérifié avant utilisation.
- **Les Hors-Trame**, un RPG de fantasy narratif au tour par tour, raconté en épisodes, un toutes les deux semaines (15 à 20 minutes chacun). Il est fourni dans son propre fichier, `Mallow-for-DVHE-The-Unwritten.bpgame`, à ajouter dans *Paramètres → Jeux* ; chaque nouvel épisode est un petit fichier `.bpepisode` ajouté de la même façon. Dans la ville de canaux de Calvaro, votre fil du destin a été coupé : menez un petit groupe à travers des conversations aux jets de dés visibles, des choix qui se suivent d’épisode en épisode, et des combats sur une grille où poussées, canaux et cloches comptent. Chaque cours validé rapporte 5 pièces d’or et 1 Inspiration (une relance). L’épisode 1, *Les Cloches muettes*, est fourni avec le jeu.
- **Ajouter à Outlook.** Un clic ajoute un événement d’une actualité ou de votre emploi du temps à votre calendrier Outlook, un second clic le retire. Vous pouvez aussi télécharger un fichier `.ics` pour toute autre application d’agenda.
- **Mallow, le chat du portail.** Un petit chat chocolat couché en pain dans le coin en bas à gauche de chaque page du portail. Ses yeux suivent votre pointeur et il cligne des yeux quand vous cliquez sur lui. Il vous transmet tous les messages de l’extension (progression de l’IA, Outlook, mises à jour…) dans sa bulle, et vous prévient quand une **nouvelle note** ou un **nouveau document** apparaît (il vérifie toutes les 20 minutes tant que le portail est ouvert), jamais pour les Actualités du campus ni les annonces des cours. Cliquez sur lui pour voir les nouveautés. Choisissez son pelage parmi 20 inspirés de vraies races (siamois, maine coon, bengal, bleu russe…) et sa taille (de petit à très grand) dans *Paramètres → Mallow*. Il se présente la première fois ; désactivez-le, ou demandez-lui de se présenter à nouveau (« Présente-toi, Mallow »), dans *Paramètres → Mallow*.
- **Vie étudiante.** Un annuaire des 63 associations de l’application de l’école, avec une courte description et les moyens de contacter chacune (e-mail, Instagram, LinkedIn, site web et sa page sur devinci.fr), plus un quiz « Trouver mon association » de 13 questions qui classe toutes les associations selon vos réponses et affiche toutes les plus proches (de 3 à 9), chacune avec les raisons pour lesquelles elle vous correspond.

## Confidentialité

- Tout fonctionne dans **votre** navigateur et utilise **vos propres** sessions. Rien n’est envoyé à un serveur de l’extension, parce qu’il n’y en a pas, et il n’y a ni pistage ni statistiques.
- Les seules choses téléchargées ailleurs sont le modèle d’IA et son moteur, une fois, si vous activez l’IA : depuis Hugging Face (huggingface.co) et GitHub (raw.githubusercontent.com). Ces sites voient qu’un téléchargement a eu lieu, rien sur vous ni vos publications.
- Les polices sont intégrées à l’extension : aucune requête ne part vers Google Fonts.
- Le modèle d’IA tourne en local. Vos publications ne sont jamais envoyées à une IA en ligne.
- Vos données (réglages, publications, résumés, épingles, événements ajoutés à Outlook) sont gardées dans le stockage propre à l’extension, que les pages du portail ne peuvent pas lire.
- « Ajouter à Outlook » ouvre Outlook avec le titre, l’heure et le lieu de l’événement dans l’adresse (ils restent dans votre historique, comme tout lien Outlook) ; la description est saisie dans le formulaire.
- Chaque personne qui l’installe ne voit que ses propres données du portail, de Viva Engage et d’Outlook.

---

## Configuration requise

- Un compte étudiant DVHE (my.devinci.fr).
- Un navigateur d’ordinateur : **Chrome, Edge, Opera (y compris GX), Brave, Comet** (recommandés), **Firefox 128+**, ou **Safari 17+** sur Mac. DuckDuckGo ne peut pas la faire fonctionner (voir plus bas).
- Pour les résumés par IA (facultatif) :
  - Un navigateur avec **WebGPU** : un Chrome, Edge, Brave ou Opera récent, ou Firefox sous Windows. L’accélération matérielle doit être activée.
  - Environ **2 Go d’espace disque libre** pour le téléchargement unique du modèle (1 Go pour le modèle plus léger).
  - Environ 2,5 Go de mémoire graphique.

## Installation

L’extension n’est sur aucun magasin d’extensions, vous l’installez donc à la main. Tout se trouve dans un seul téléchargement, **`Mallow-for-DVHE.zip`**. Décompressez-le une fois pour obtenir :

| Fichier | Pour |
|---|---|
| `Mallow-for-DVHE-chrome.zip` | Chrome, Edge, Opera, Brave, Comet et Safari |
| `Mallow-for-DVHE-firefox.zip` | Firefox |
| `…-chrome.zip.sig`, `…-firefox.zip.sig` | Signatures vérifiées par les scripts de mise à jour (vous pouvez les ignorer) |
| `README.md` | Ce guide, en anglais |
| `README.fr.md` | Ce guide, en français |

Décompressez ensuite celui de votre navigateur dans un dossier que vous garderez (voir votre navigateur ci-dessous). L’extension s’affiche sous le nom **Mallow for DVHE** ; sa version exacte est indiquée dans *Paramètres → Mettre à jour l’extension*.

### Quels navigateurs fonctionnent

| Navigateur | Fonctionne ? | Remarques |
|---|---|---|
| Chrome | Oui | Navigateur de test principal. |
| Edge | Oui | |
| Opera / Opera GX | Oui | |
| Brave | Oui | Les Brave Shields ne la gênent pas. |
| Comet (Perplexity) | Oui | Basé sur Chromium, s’installe comme sur Chrome. |
| Firefox 128+ | Oui | Utilisez le zip `-firefox`. Une installation normale est temporaire (voir plus bas). |
| Safari 17+ (Mac) | Oui, avec Xcode | Safari n’accepte que les extensions intégrées à une app Mac ; un script la crée. |
| Téléphones | **Non** | Les navigateurs de téléphone ne sont pas pris en charge. |
| DuckDuckGo | **Non** | Le navigateur DuckDuckGo ne permet pas d’installer d’extensions (sous Windows, il n’autorise que deux gestionnaires de mots de passe, Bitwarden et LastPass ; sur Mac, aucune). Nous ne pouvons rien y changer. |

Les résumés par IA locale ont aussi besoin de WebGPU, qui dépend du navigateur et de l’ordinateur : c’est dans Chrome, Edge, Opera et Brave qu’il est le plus fiable. Sans WebGPU, tout le reste fonctionne et vous obtenez des résumés courts à la place.

### Chrome, Edge, Opera, Brave, Comet

1. Décompressez `Mallow-for-DVHE-chrome.zip` dans un dossier que vous garderez, par exemple `Documents\Mallow for DVHE`.
2. Ouvrez la page des extensions (taper `chrome://extensions` fonctionne dans tous ces navigateurs) :
   - Chrome / Comet : `chrome://extensions`
   - Edge : `edge://extensions`
   - Opera / Opera GX : `opera://extensions`
   - Brave : `brave://extensions`
3. Activez le **Mode développeur** (en haut à droite, ou dans le menu de gauche sur Edge).
4. Cliquez sur **Charger l’extension non empaquetée** et sélectionnez le dossier décompressé (celui qui contient `manifest.json`).
5. Épinglez l’extension avec l’icône en forme de pièce de puzzle si vous le souhaitez. Un clic dessus ouvre le nouveau portail.

### Firefox (128 ou plus récent)

1. Décompressez `Mallow-for-DVHE-firefox.zip` dans un dossier que vous garderez.
2. Ouvrez `about:debugging#/runtime/this-firefox` → **Charger un module complémentaire temporaire…** et choisissez `manifest.json` dans ce dossier.
3. Si le portail ne change pas, ouvrez `about:addons` → Mallow for DVHE → **Permissions** et autorisez *my.devinci.fr*.

Firefox supprime les modules temporaires à sa fermeture : il faut donc la recharger après chaque redémarrage (vos réglages sont conservés). Pour la garder définitivement, il faut **Firefox Developer Edition** ou **Nightly** avec `xpinstall.signatures.required` réglé sur `false` dans `about:config`, puis installer `Mallow-for-DVHE-firefox.zip` depuis `about:addons` → roue dentée → *Installer un module depuis un fichier*. La version normale de Firefox ne garde que les modules signés par Mozilla.

### Safari (Mac, Safari 17 ou plus récent)

1. Installez **Xcode** depuis l’App Store (gratuit, volumineux) et ouvrez-le une fois.
2. Décompressez `Mallow-for-DVHE-chrome.zip` dans un dossier que vous garderez.
3. Double-cliquez sur **Make Safari app.command** dans ce dossier (si macOS le bloque, ouvrez le Terminal, tapez `bash ` avec une espace, glissez-y le fichier et appuyez sur Entrée). Il transforme l’extension en une petite app dans votre dossier Applications.
4. Dans Safari : **Réglages → Avancés** → cochez *Afficher les fonctionnalités pour les développeurs web* ; puis **Réglages → Développeur** → cochez *Autoriser les extensions non signées*.
5. **Réglages → Extensions** → cochez Mallow for DVHE et autorisez-la sur my.devinci.fr.

Safari désactive *Autoriser les extensions non signées* à chaque fermeture : recochez-la après avoir relancé Safari. Si le script n’arrive pas à créer l’app tout seul, il ouvre le projet dans Xcode : choisissez votre identifiant Apple dans *Signing & Capabilities* et appuyez sur Run.

---

## Première utilisation

1. **Connectez-vous à my.devinci.fr** comme d’habitude. Le nouveau design apparaît sur chaque page du portail.
2. **Actualités du campus :** connectez-vous une fois à **Viva Engage** (https://engage.cloud.microsoft) avec votre compte de l’école, dans le même navigateur.
   - Ouvrez *Vie scolaire → Actualités du campus* et cliquez sur **Actualiser depuis Viva Engage**.
   - Un onglet s’ouvre en arrière-plan quelques secondes pour lire vos communautés.
3. **Résumés par IA (facultatif) :** dans *Paramètres → Résumés par IA*, activez l’interrupteur et choisissez un modèle :
   - **Qwen 2.5 · 3B :** meilleure précision, environ 2 Go.
   - **Qwen 2.5 · 1.5B :** plus rapide, environ 1 Go.

   Le modèle se télécharge une seule fois puis fonctionne hors ligne.
4. **Ajouter à Outlook :** connectez-vous une fois à **Outlook sur le web** (https://outlook.office.com) dans le même navigateur.

### La mise à jour quotidienne

Jusqu’à 4 fois par jour (deux par défaut) : à la première ouverture du portail chaque jour, puis à la première visite après chaque heure choisie (de 1 à 4 mises à jour par jour, dans *Paramètres → Mise à jour quotidienne* : deux fois, c’est aussi après 12:00 ; 3 fois, après 12:00 et 17:00 ; 4 fois, après 10:00, 13:00 et 17:00), l’extension :

1. récupère les nouvelles publications de Viva Engage ;
2. fait comparer par l’IA les doublons français/anglais possibles ;
3. résume les nouvelles publications.

Une notification dans le coin indique combien de temps cela devrait prendre ; l’estimation apprend la vitesse de votre ordinateur. **Gardez l’onglet ouvert** jusqu’à la fin. Vous pouvez continuer à utiliser le portail dans cet onglet. Si vous le fermez, la mise à jour reprend la prochaine fois que vous ouvrez le portail dans la journée.

Vous pouvez aussi la lancer à tout moment avec **Actualiser depuis Viva Engage** ou **Résumer maintenant** sur la page Actualités du campus.

### Comment les résumés évitent les détails inventés

- On demande à l’IA de n’utiliser que ce que dit la publication.
- Chaque phrase qu’elle écrit est comparée à la publication. Une phrase est **supprimée** si elle contient un nom, un nombre, une date, un jour, un mois ou un lien absent de l’original.
- S’il en reste trop peu, ce sont les premières lignes de la publication qui s’affichent, avec l’étiquette **Premières lignes**. Les publications courtes sont affichées en entier.
- Chaque publication a **Afficher l’original** et **Ouvrir dans Viva Engage**, pour toujours pouvoir vérifier.

### Ajouter à Outlook

- **Ajouter :** un onglet Outlook caché s’ouvre avec l’événement prérempli, l’extension appuie sur Enregistrer, puis l’onglet se ferme.
- **Retirer :** Outlook s’ouvre dans un onglet à côté du portail pendant quelques secondes, l’extension supprime l’événement, puis vous revenez au portail.
- La date, l’heure et le lieu sont lus dans la publication et affichés à côté du bouton. Vérifiez-les avant d’ajouter.
- Seuls les événements ajoutés avec le bouton peuvent être retirés avec lui. Si vous renommez ou déplacez l’événement dans Outlook, supprimez-le là-bas.
- **Astuce emploi du temps :** pour vos cours et examens, le plus simple est de vous abonner une fois au lien iCal du portail (*Calendrier → Flux iCal*) dans Outlook, via *Ajouter un calendrier → S’abonner à partir du web*.

---

## Paramètres

Ouvrez-les avec l’icône de roue dentée ou via *Mon compte → Paramètres*.

Chaque section s’ouvre d’un clic et affiche votre choix actuel quand elle est fermée. **Général** vient en premier, puis **Personnalisation**.

Général :
- **Langue :** English ou Français (change aussi la langue du portail).
- **Ouvrir le portail avec le nouveau design :** activé, my.devinci.fr s’ouvre automatiquement avec le nouveau design. Désactivez-le pour garder le portail classique et n’ouvrir le nouveau design qu’avec le bouton de l’extension.
- **Mise à jour quotidienne :** active ou non la lecture automatique, de 1 à 4 fois par jour selon votre choix, de Viva Engage et De Vinci Learning (désactivée, ils ne se mettent à jour que quand vous appuyez sur Actualiser).
- **Résumés par IA :** activation, choix du modèle, **Tester la carte graphique**, **Refaire tous les résumés** et **Supprimer le modèle téléchargé**.
- **Mettre à jour l’extension :** ouvre la page de mise à jour pas à pas.
- **Retours :** *Envoyer un retour* ouvre le formulaire de retours (Microsoft Forms) avec votre version, votre navigateur et la page actuelle déjà remplis. Le lien est aussi en bas de chaque page. Rien n’est envoyé tant que vous n’envoyez pas le formulaire.
- **Recharger toutes les données.**

Personnalisation :
- **Thème et bandeau :** 14 thèmes de couleur, plus la couleur du bandeau (19 ou la vôtre) et son style (uni, dégradé ou verre).
- **Mode sombre.**
- **Couleurs des cours par bâtiment :** un seul interrupteur. Les cours sur le campus prennent la couleur de leur bâtiment (A bleu, B violet, C turquoise), plus foncée à mesure que l’étage monte ; la salle indique les deux (PARC-A305 → bâtiment A, 3e étage). Les autres salles sont grises, les cours en ligne orange, vos événements verts, les examens rouges. Désactivé, tous les cours sur le campus sont du même bleu.
- **Style :** Standard, ou Minimal : toutes les pages en dessin au trait épuré, en police Space Grotesk (feuille blanche à grille de points, contours fins, sans couleurs ni ombres). Fonctionne avec le mode sombre ; les fonds d’écran et les thèmes sont en pause tant qu’il est actif.
- **Fond d’écran :** 50 fonds d’écran ou votre propre image, et l’intensité du flou des encadrés en verre.
  - **Pack Funky (facultatif) :** trois images en plus, fournies dans un téléchargement à part, `Better-Portal-DVHE-Funky-pack.bpwall`, pour que l’extension reste légère. Dans Paramètres → Fond d’écran → Funky, cliquez sur **Ajouter le pack Funky** et choisissez le fichier. **Supprimer le pack Funky** (deux clics) le retire du navigateur ; si l’une de ses images était votre fond d’écran, le fond d’écran revient à « Aucun ». Le pack reste installé lors des mises à jour.
- **Mallow :** activé ou non, sa taille, son pelage (32 races, plus les Chats spéciaux Ponyo, Patachon, Loki, Maddy, Maloo et Bernard), et *Présente-toi, Mallow*.
- **Vos liens d’accès rapide :** choisissez des pages du portail dans une liste ou ajoutez un autre site ; retirez-les depuis la barre de gauche.

Pour voir la version d’origine d’une page, utilisez **Version classique de cette page** en bas, ou ajoutez `?fsclassic=1` à l’adresse.

## Mise à jour

**Ne supprimez pas l’extension pour la mettre à jour.** La supprimer efface le modèle d’IA téléchargé, les résumés et les publications.

Depuis la version 1.26.0, l’extension surveille son propre dossier : dès que les fichiers d’une nouvelle version sont en place, elle **redémarre toute seule** et recharge le portail (inutile d’appuyer sur Actualiser dans la page des extensions). *Paramètres → Mettre à jour l’extension* ouvre une page qui reprend ces étapes.

1. Téléchargez le nouveau `Mallow-for-DVHE.zip` dans votre dossier **Téléchargements** (sans le décompresser).
2. Mettez-le dans le dossier de l’extension :
   - **Windows :** la première fois, ouvrez le dossier de l’extension et double-cliquez sur **Update Better Portal DVHE.cmd** (si Windows affiche un avertissement, cliquez sur *Informations complémentaires* → *Exécuter quand même*). Il prend le `Mallow-for-DVHE.zip` le plus récent de vos Téléchargements, choisit la version adaptée à votre navigateur, l’installe et ajoute un raccourci **Update Mallow for DVHE** sur votre bureau. Les fois suivantes, double-cliquez simplement sur ce raccourci.
   - **Mac :** la première fois, ouvrez l’app **Terminal**, tapez `bash ` (avec une espace), glissez **Update Better Portal DVHE.command** depuis le dossier de l’extension dans la fenêtre et appuyez sur Entrée. Lancé ainsi, macOS ne demande pas d’autorisation dans les Réglages Système. Le script installe la mise à jour et ajoute un lanceur **Update Mallow for DVHE** dans vos **Téléchargements**, là où arrive le zip : les fois suivantes, double-cliquez simplement dessus. (Si vous le supprimez, la prochaine mise à jour lancée depuis le dossier de l’extension le remet.) Le lanceur est écrit sur votre Mac, donc macOS ne le bloque pas, et le script retire du dossier de l’extension la marque « téléchargé depuis Internet » de macOS (seulement après la vérification de la signature), donc ses scripts n’ont plus besoin d’autorisation non plus.
   - **À la main :** décompressez-le, puis décompressez la version de votre navigateur (`-chrome` ou `-firefox`) et copiez tout dans le dossier de l’extension en remplaçant les fichiers (les fichiers doivent être à côté de `manifest.json`, pas dans un sous-dossier).
3. Ouvrez le portail (ou gardez-le ouvert) : l’extension redémarre avec la nouvelle version et Mallow vous le dit.

Les scripts de mise à jour savent si votre copie est la version Firefox et installent celle qui correspond. Ils n’installent que des **versions officielles** : chaque version du zip est signée avec la clé du développeur, et les scripts vérifient cette signature avant de copier quoi que ce soit, donc un zip fabriqué ou modifié par quelqu’un d’autre est refusé. Ils ne copient aussi que les types de fichiers qu’une mise à jour contient. Sur **Firefox**, cliquez sur *Recharger* dans `about:debugging` si l’extension ne redémarre pas toute seule. Sur **Safari**, lancez le script de mise à jour, puis relancez **Make Safari app.command** pour recréer l’app.

**Depuis GitHub, avec Homebrew (Mac) :** une fois l’extension publiée sur GitHub, `brew install <nom>/better-portal/better-portal-dvhe`, puis `better-portal-dvhe setup "<dossier de votre extension>"` tient ce dossier à jour (vos données restent), et `better-portal-dvhe autoupdate on` le fait une fois par semaine tout seul (`better-portal-dvhe update` à tout moment pour plus tôt). Sans Homebrew, l’extension consulte GitHub une fois par semaine et Mallow propose le téléchargement quand une nouvelle version sort (*Paramètres → Mettre à jour l’extension* contient l’interrupteur et un bouton *Vérifier maintenant*). Sur Firefox et Zen, la version signée par Mozilla se met à jour toute seule. Détails dans le README du dépôt.

Vous ne savez pas où se trouve le dossier de l’extension ? Dans la page des extensions, *Détails* sur Mallow for DVHE l’indique à côté de *Chargée depuis*.

Le script Windows utilise le réglage *Bypass* de PowerShell pour cette seule fenêtre, parce que Windows bloque par défaut les scripts locaux non signés ; rien n’est modifié sur votre ordinateur, et le script refuse toute mise à jour dont la signature ne correspond pas.

## Dépannage

| Problème | Que faire |
|---|---|
| Mallow dit « Le nouveau design n’a pas pu démarrer sur cette page » | Le portail classique reste utilisable. Envoyez au développeur la ligne que Mallow affiche (erreur et navigateur). |
| « Une connexion est nécessaire » (dit par Mallow, ou dans un encadré en bas quand Mallow est désactivé) | L’un des sites que lit l’extension (my.devinci.fr, Viva Engage, De Vinci Learning ou Outlook) vous a déconnecté. Cliquez sur son bouton **Se connecter à…**, connectez-vous, puis revenez sur l’onglet du portail : tout se met à jour tout seul. |
| « Ce navigateur n’a pas WebGPU » | Mettez à jour votre navigateur et activez l’accélération matérielle (Paramètres → Système). Sans WebGPU, les publications affichent leurs premières lignes au lieu d’un résumé. |
| « No available adapters. » dans les erreurs de l’extension, ou « WebGPU n’a trouvé aucun adaptateur graphique » | Le navigateur n’arrive pas à utiliser votre carte graphique. Activez *Utiliser l’accélération graphique si disponible* (Paramètres → Système), redémarrez le navigateur et vérifiez `chrome://gpu` (WebGPU doit indiquer « Hardware accelerated »). Cliquez ensuite sur **Réessayer** dans la barre de l’IA. En attendant, l’extension ne revérifie que tous les 3 jours, pour que l’erreur ne s’accumule pas. |
| La première mise à jour de l’IA est longue | C’est le téléchargement unique du modèle (1 à 2 Go). Les mises à jour suivantes ne résument que les nouvelles publications. |
| Outlook s’ouvre dans l’*application* Outlook au lieu du navigateur | Allez sur `chrome://apps`, faites un clic droit sur Outlook et désactivez **Ouvrir les liens pris en charge**. |
| Une page semble cassée | Utilisez **Version classique de cette page**. Le portail a peut-être changé ; merci de le signaler. |
| Un doublon français/anglais est encore affiché, ou deux publications différentes ont été fusionnées | Utilisez les liens de la publication pour voir les deux versions sur Viva Engage, et signalez les deux publications. |
| Avertissement à propos de `powerPreference` dans la page des extensions | Sans gravité ; cliquez sur **Tout effacer**. |

## Limites connues

- L’extension lit les pages du portail, de Viva Engage et d’Outlook. Si DVHE ou Microsoft les modifient, certaines parties peuvent cesser de fonctionner jusqu’à une mise à jour de l’extension.
- L’ajout et la suppression dans Outlook fonctionnent en appuyant sur les propres boutons Enregistrer et Supprimer d’Outlook (interface en anglais ou en français).
- Les petits modèles d’IA peuvent encore mal comprendre une publication. Les vérifications suppriment les détails non fondés, mais lisez toujours l’original pour tout ce qui compte, comme les dates limites, les salles ou les prix.
- Les contacts de l’école, les descriptions et les contacts des associations viennent des pages publiques de l’école et de son annuaire des associations sur devinci.fr (vérifiés en novembre 2026) et peuvent devenir obsolètes. Chaque fiche renvoie vers sa source.

## Fichiers

| Fichier | Rôle |
|---|---|
| `manifest.json` | Définition de l’extension (nom *Mallow for DVHE*). La version `-firefox` contient celle de Firefox (script d’arrière-plan au lieu d’un service worker, identifiant Firefox). |
| `store.js` | Garde les données de l’extension dans son propre stockage (pas dans celui du portail) et y déplace une fois les anciennes données. |
| `LICENSE.txt`, `THIRD-PARTY-NOTICES.txt` | La licence MIT du code propre à Mallow for DVHE, et les licences des parties tierces qu’il inclut (WebLLM, Apache TVM, polices, petites bibliothèques). |
| `fonts.js`, `OFL.txt` | Inter et Inter Display, plus Space Grotesk pour le style Minimal, intégrées (pas de Google Fonts), et leur licence. |
| `content.js`, `app.js`, `styles.js` | La nouvelle interface et ses styles. |
| `data.js` | Lit les données de my.devinci.fr. |
| `assos.js`, `contacts.js` | Annuaire des associations et contacts de l’école. |
| `gpucheck.html`, `gpucheck.js` | Le test de la carte graphique (Paramètres → Résumés par IA → Tester la carte graphique). |
| `wallpapers.js` | Les fonds d’écran (dégradés, paysages et motifs dessinés en code). |
| `mallow-art.js` | Le dessin de Mallow, ses 20 pelages inspirés de races et les Chats spéciaux. |
| `games.js` | Le cœur des jeux : plusieurs jeux peuvent être installés côte à côte, chacun depuis son propre fichier. Il lit les fichiers de jeu et d’épisode (des données seulement, jamais du code) et connaît les kits, les types de jeux que l’extension sait faire tourner ; chaque jeu garde sa propre progression. Les fichiers d’épisode ajoutent du contenu à un jeu déjà installé. |
| `rpg-core.js`, `rpg.js` | Le kit de RPG narratif, sur lequel tourne Les Hors-Trame : vérifie et charge les fichiers de jeu et d’épisode, puis les règles (dés, tests de caractéristique, choix, l’Effilochage, l’approbation, combats au tour par tour sur une grille) et les écrans. L’histoire elle-même est dans les fichiers séparés `.bpgame` et `.bpepisode`. |
| `kibble-core.js`, `kibble.js` | Le kit de tower defense, sur lequel tourne Surdéfense des croquettes : vérifie et charge le fichier du jeu, puis les règles (usine, types de dégâts, recherche, atelier), les écrans et le dessin. Le contenu du jeu est dans le fichier séparé `.bpkibble`. |
| `mallow-run.js` | Un petit jeu caché avec Mallow. À vous de le trouver. |
| `mallow.js` | Mallow le chat : dessin, yeux, présentation, et la surveillance des nouvelles notes et nouveaux documents. |
| `update.html`, `update.js` | La page de mise à jour (étapes pour installer une nouvelle version, puis attente de celle-ci). |
| `Update Better Portal DVHE.cmd`, `update.ps1`, `Update Better Portal DVHE.command` | Scripts de mise à jour pour Windows et Mac : installent dans le dossier de l’extension le `Mallow-for-DVHE.zip` le plus récent (ou une version `-chrome` / `-firefox` seule) de vos Téléchargements, en choisissant celle qui correspond au navigateur. |
| `Make Safari app.command` | Mac uniquement : intègre l’extension dans une app Safari avec le convertisseur d’Apple (nécessite Xcode). |
| `feedback.js` | Le lien du formulaire de retours (Microsoft Forms). |
| `i18n.js` | Version française de l’interface. |
| `engage-main.js`, `engage-bridge.js` | Lisent vos communautés Viva Engage. |
| `dvl-bridge.js` | Sur Firefox et Zen, fait les requêtes De Vinci Learning depuis un onglet DVL, car ces navigateurs n’envoient pas votre connexion DVL avec les requêtes d’arrière-plan de l’extension. |
| `ai.html`, `ai.js`, `web-llm.js` | L’IA locale (WebLLM). `web-llm.js` est une copie minifiée, sans le moteur de sortie structurée (grammaire JSON) qui ne sert pas ici : environ 1 Mo de moins. |
| `outlook.js`, `background.js` | Ajout et suppression dans Outlook, accès à De Vinci Learning et tâches en arrière-plan. |
| `README.md`, `README.fr.md` | Ce guide, en anglais et en français. |

Les scripts des zips sont minifiés pour prendre moins de place ; ils fonctionnent exactement comme les sources lisibles.

## Crédits

- Développé par **WooDPlank**.
- Inspiré du projet de Design Thinking « Fellowship ».
- IA locale : [WebLLM](https://github.com/mlc-ai/web-llm) (MLC AI, Apache 2.0) avec les modèles Qwen 2.5 (Alibaba Cloud), téléchargés depuis Hugging Face.
