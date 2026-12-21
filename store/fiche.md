# Fiche du Chrome Web Store

## Nom

palavra, lire en portugais

## Description courte

Sélectionnez un mot portugais sur une page pour voir sa traduction en français, puis révisez-le avec des flashcards.

## Description longue

palavra aide à lire des pages en portugais sans quitter sa lecture.

Sélectionnez un mot ou une courte expression, et la traduction en français s'affiche juste à côté. Échap ou un clic ailleurs referme la bulle. Elle s'utilise aussi au clavier et avec un lecteur d'écran.

Chaque mot traduit rejoint votre liste, avec la phrase où vous l'avez rencontré. Depuis l'icône de l'extension, vous pouvez chercher un mot, le supprimer ou exporter toute la liste dans un fichier CSV pour Anki.

Le mode Réviser montre le mot portugais dans sa phrase, puis sa traduction. Une carte sue revient après 1, 3, 7 puis 16 jours. Une carte à revoir repasse dans la même séance.

La traduction est faite par le traducteur intégré à Chrome, directement sur votre ordinateur. Les mots que vous cherchez ne sont envoyés à aucun serveur, et il n'y a pas de compte à créer. Au premier mot, Chrome télécharge son modèle de traduction, ce qui peut prendre une minute.

À savoir avant d'installer
- Il faut Chrome 138 ou plus récent, sur ordinateur.
- L'extension fonctionne sur les pages en HTTPS et seulement sur du texte en portugais.
- Un mot isolé est parfois mal traduit. Sélectionner l'expression entière aide souvent.

Le code est libre, sous licence MIT, sur https://github.com/alexandreromanini/palavra

## Catégorie et langue

Éducation, français

## Objectif unique

Traduire en français les mots portugais sélectionnés sur une page web et les faire réviser.

## Justification des autorisations

### storage

Enregistre sur l'ordinateur les mots traduits, leur phrase d'origine et l'avancement des révisions. Sans cette autorisation, la liste et les flashcards seraient vides à chaque ouverture.

### Accès aux sites (https://*/*)

La bulle doit s'ouvrir dès qu'un mot est sélectionné, et un texte en portugais peut se trouver sur n'importe quel site (presse, blogs, encyclopédies). Il n'existe pas de liste de domaines qui couvrirait cet usage. Le script n'agit qu'au moment d'une sélection, ignore les champs de saisie et n'affiche rien si le texte n'est pas en portugais. Il n'ajoute à la page que la bulle et n'envoie aucune donnée. Les pages en HTTP sont exclues, car le traducteur de Chrome n'y fonctionne pas.

### Code distant

Aucun. Tout le code est dans le paquet.

## Données utilisateur

Case à cocher, « Contenu de sites Web ». Le mot sélectionné et sa phrase sont enregistrés sur l'ordinateur et ne sont jamais transmis. Les trois engagements (pas de vente, pas d'usage étranger à l'objectif unique, pas d'usage pour évaluer une solvabilité) sont respectés.

Politique de confidentialité sur https://github.com/alexandreromanini/palavra/blob/main/PRIVACY.md

## Visuels

- `1-bulle.png`, `2-liste.png` et `3-flashcards.png` en 1280x800
- `tuile-440x280.png` pour la petite tuile promotionnelle
- `../icons/128.png` pour l'icône
