# Politique de confidentialité de palavra

Dernière mise à jour le 21 décembre 2026.

palavra n'a ni serveur, ni compte utilisateur, ni outil de mesure d'audience. L'extension ne transmet aucune donnée, que ce soit à son auteur ou à un tiers.

## Ce qui est enregistré sur l'ordinateur

Pour chaque mot traduit, l'extension garde dans le stockage local de Chrome (`chrome.storage.local`)

- le mot et sa traduction,
- la phrase où il se trouvait, coupée à 200 caractères environ,
- la date et le nombre de recherches,
- l'avancement de la révision, c'est-à-dire la boîte et la date de la prochaine carte.

L'adresse et le titre de la page ne sont pas enregistrés.

On peut supprimer un mot depuis la liste. Désinstaller l'extension efface tout.

## Ce que l'extension lit sur les pages

L'extension est présente sur les pages en HTTPS parce qu'un mot portugais peut se trouver sur n'importe quel site. Elle ne lit le texte qu'au moment d'une sélection, pour reconnaître la langue et retrouver la phrase. Elle ignore les champs de saisie et les zones de texte modifiables.

## Ce qui est envoyé à une API de traduction

Rien. La traduction utilise l'API Translator intégrée à Chrome, qui fonctionne sur l'ordinateur. Au premier usage, Chrome télécharge le modèle de traduction depuis les serveurs de Google. Ce téléchargement est géré par le navigateur et ne contient pas les mots sélectionnés.

## Export

Le fichier CSV est créé sur l'ordinateur quand on clique sur « Exporter pour Anki ». Il n'est envoyé nulle part.

## Contact

Les questions se posent dans les [issues du dépôt](https://github.com/alexandreromanini/palavra/issues).
