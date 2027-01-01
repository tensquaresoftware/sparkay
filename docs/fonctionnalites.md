# Fonctionnalités implémentées de Sparkay

Inventaire des fonctionnalités réellement présentes dans l’application Sparkay. Chaque ligne décrit une fonctionnalité.

Sparkay est une application mobile iOS et Android, hors ligne, pour capturer des notes d’inspiration musicale et les retrouver plus tard.

## Navigation et interface

- Cinq onglets : Accueil, Capture, Recherche, Aide et Système.
- L’ouverture de l’application mène à l’écran Accueil.
- Un écran de démarrage s’affiche au lancement, puis se ferme une fois l’application prête.
- Si une mise à jour Expo est disponible, l’application la télécharge et se relance ; hors ligne, elle continue avec la version déjà installée.
- La barre de titre affiche le nom de la page, avec un bouton Retour sur les piles Système et sur l’aide contextuelle.
- Un appui simple sur le titre de page bascule entre thème clair et thème sombre.
- Un double appui sur le titre de page parcourt la palette de couleurs principales et désactive le mode aléatoire.
- Un appui long sur le titre de page bascule entre le français et l’anglais.
- L’icône d’aide ouvre l’onglet Aide directement sur la section liée à l’écran courant, avec retour vers cet écran.
- Quitter Capture avec des modifications non enregistrées demande confirmation avant d’abandonner le formulaire.
- Pendant une opération sur la base de données, un indicateur d’occupation s’affiche, les actions concernées se bloquent et la barre d’onglets se grise.

## Accueil

- L’écran Accueil affiche la marque Sparkay et le slogan de l’application.
- Deux boutons mènent directement à Capture et à Recherche.
- La liste des notes récentes montre jusqu’à 30 notes, de la plus récente à la plus ancienne.
- Les notes s’affichent en défilement continu ou en grille paginée, selon le mode choisi dans la barre de titre.
- Chaque carte de note montre l’artiste, le titre, un extrait de description, la date de création ou de modification, et un cœur favori.
- Si la bibliothèque est vide, un message invite à capturer une note ou à importer un fichier CSV.

## Capture et édition

- Capture crée une note structurée en trois blocs : infos de piste, événement musical, puis infos optionnelles repliables.
- Les champs obligatoires sont Artiste, Titre, Description, Début et Fin.
- Les infos optionnelles couvrent Album, Genre, numéro de piste, Durée, Tempo, Label, Année, Compilation, Mix, Lien Web et Commentaire.
- Début et Fin se saisissent en `mm:ss` ou `hh:mm:ss` ; Fin doit être postérieure à Début.
- La Durée, si elle est renseignée, suit le même format de temps que Début et Fin.
- La saisie des temps n’accepte que les chiffres et le caractère `:`.
- Compilation et Mix sont des cases à cocher pour regrouper la note.
- Le Lien Web accepte une adresse `http://` ou `https://`.
- La validation affiche une erreur par champ et un bandeau si l’enregistrement est tenté avec des champs manquants ou invalides.
- Les bornes de saisie sont 1 à 999 pour le numéro de piste, 0 à 999 pour le tempo, et 1900 à 2100 pour l’année.
- L’autocomplétion propose, pendant la saisie, des valeurs déjà enregistrées pour Artiste, Titre, Album et Genre, sans tenir compte des accents.
- Un bouton d’effacement vide un champ déjà rempli.
- Enregistrer écrit la note dans la base locale, affiche un bandeau de succès, puis revient à l’Accueil (création) ou à la fiche (édition).
- Réinitialiser vide le formulaire après confirmation.
- Depuis la fiche, Éditer rouvre le même formulaire avec la note chargée, et ouvre les infos optionnelles si elles sont déjà renseignées.
- Le clavier peut se fermer d’un tap hors champ, et le champ actif est ramené dans la zone visible.
- Au retour de l’aide Capture, le dernier champ utilisé reprend le focus.

## Fiche note

- La fiche affiche la note de façon structurée : infos de piste, événement musical, infos optionnelles, dates de création et de modification.
- Les champs optionnels vides s’affichent avec un tiret.
- Éditer ouvre Capture en mode modification.
- Supprimer retire la note après confirmation ; l’action est irréversible.
- Le cœur permet de marquer ou de retirer le statut favori depuis la fiche et depuis les cartes de liste.
- Un lien web s’affiche sous forme de capsule (YouTube, Spotify, Bandcamp, etc., sinon le nom d’hôte) et s’ouvre dans l’application associée.
- Depuis une liste, la fiche permet d’aller à la première, précédente, suivante ou dernière note de cette liste.
- Le retour à la liste conserve la place et marque la note par laquelle on était entré.
- Si la note n’existe plus, la fiche affiche un état de chargement puis un message d’introuvable.

## Recherche

- La barre de recherche accepte des mots-clés et des filtres, sans tenir compte de la casse ni des accents.
- Sans requête, Recherche affiche toute la bibliothèque, de la note la plus récente à la plus ancienne ; avec une requête, elle filtre cette même bibliothèque.
- Un mot simple est optionnel : une note correspond si l’un de ces mots apparaît dans les textes indexés.
- `+mot` rend un mot obligatoire, et `-mot` l’exclut.
- Les guillemets regroupent plusieurs mots en un seul terme ; un guillemet non fermé déclenche un avertissement.
- Un filtre s’écrit `alias:valeur`, avec un alias anglais court ou long pour chaque champ de note, le favori et la date de création.
- `+filtre:valeur` exige la correspondance, et `-filtre:valeur` l’exclut.
- Les filtres texte cherchent une sous-chaîne ; les temps, booléens, numéros, dates, durée, tempo et année exigent une égalité.
- Les alias courts Compilation, Mix et Favori (`c`, `m`, `f`) acceptent `y` ou `n` ; les alias longs acceptent `yes` ou `no`.
- Les filtres de mois acceptent `AAAA-MM` ou `MM` ; Début et Fin acceptent `mm:ss` et `hh:mm:ss`.
- Un filtre inconnu, un booléen invalide ou un filtre mal formé affiche un avertissement et est ignoré ; un filtre encore incomplet pendant la saisie est ignoré sans erreur.
- Lorsque la requête trouve au moins une note, les étincelles et le compteur de résultats s’activent.
- Le bouton d’enregistrement ajoute la requête courante aux requêtes récentes, jusqu’à 12 entrées, réutilisables, supprimables une à une ou toutes d’un coup.
- Un bouton dans le champ efface la recherche en cours.
- En mode grille, trois notes s’affichent par page, avec navigation première, précédente, suivante, dernière, et puces de pages.
- En mode défilement continu, 120 notes s’affichent d’abord, puis un bouton charge les 120 suivantes.
- Sans résultat, des conseils d’élargissement s’affichent, avec un accès à l’aide Recherche.
- Le mode d’affichage (défilement ou grille) est commun à Accueil et Recherche, et reste mémorisé.

## Favoris et dates

- Les favoris se filtrent dans Recherche avec `f:y` / `f:n` ou `favorite:yes` / `favorite:no`.
- Dans les listes, la légende indique si la note a été créée ou modifiée.
- En français, les dates s’affichent au format `JJ/MM/AAAA à HH:mm` ; en anglais, `YYYY-MM-DD at HH:mm`.

## Aide

- L’onglet Aide propose un guide en accordéons : À propos, Capture, Recherche, Import/Export, Navigation et Réglages.
- L’aide Recherche détaille les opérateurs, la table des filtres, des exemples de requêtes et le dépannage.
- Les exemples de requêtes de l’aide sont sélectionnables pour être copiés.
- Le contenu d’aide suit la langue active de l’application.

## Système, réglages et base

- L’onglet Système affiche la version de l’application et ouvre Réglages, Base de données et Débogage.
- La langue se règle sur Système, Anglais ou Français ; à la première installation, elle suit le réglage du téléphone.
- Le thème se règle sur Système, Clair ou Sombre ; à la première installation, il suit le réglage du téléphone.
- Douze pastilles permettent de choisir la couleur principale ; l’orange est la couleur par défaut.
- Le mode Aléatoire choisit une couleur au lancement de l’application.
- Le mode Aléatoire+ change aussi la couleur à intervalle régulier (1, 5, 15, 30 ou 60 minutes) tant que l’application est ouverte.
- La page Base de données affiche le nombre de notes, d’artistes, d’albums, de titres, de genres et de favoris.
- Exporter CSV écrit toutes les notes et leurs favoris dans un fichier, puis propose de le partager via la feuille système lorsque celle-ci est disponible.
- Importer CSV charge un fichier choisi par l’utilisateur ; en cas d’erreur de validation, rien n’est écrit dans la base.
- L’import refuse les identifiants en double dans le fichier, met à jour une note existante si l’`id` correspond, et accepte l’en-tête canonique, l’ancien ordre de colonnes, et l’alias `url` pour le lien web.
- Réinitialiser Favoris retire tous les cœurs et conserve les notes.
- Nettoyer Base Données vérifie l’intégrité et supprime uniquement les favoris orphelins.
- Réinitialiser Base Données supprime toutes les notes après une double confirmation.
- L’écran Débogage permet d’ouvrir une note sans contexte de liste, et d’apercevoir un message d’erreur d’export simulé.

## Transversal

- L’interface, l’aide et les dates existent en français et en anglais.
- Notes et favoris sont stockés localement dans SQLite ; capture et recherche fonctionnent sans réseau.
- Les préférences de langue, thème, couleur, historique de recherche et mode de liste sont enregistrées sur l’appareil.
