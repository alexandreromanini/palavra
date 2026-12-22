# palavra

Une extension Chrome pour lire en portugais sur le web. On sélectionne un mot ou une courte expression, la traduction en français s'affiche à côté, et le mot rejoint une liste qu'on révise ensuite avec des flashcards.

De février à juillet 2027, je pars en mobilité au Brésil, à l'UFSC. J'apprends le portugais avant le départ, et palavra doit m'aider à le lire.

<p align="center"><img src="docs/demo.gif" alt="Sélection de deux passages dans un article de Wikipédia en portugais, puis liste des mots et révision d'une carte" width="800"></p>

L'article de la démo est [Floresta](https://pt.wikipedia.org/wiki/Floresta), sur Wikipédia en portugais (CC BY-SA 4.0).

## Installation

Il faut Chrome 138 ou plus récent, sur ordinateur. L'extension n'est pas encore sur le Chrome Web Store, elle s'installe en mode développeur.

1. Télécharger `palavra.zip` depuis la [dernière version](https://github.com/alexandreromanini/palavra/releases/latest) et le décompresser.
2. Ouvrir `chrome://extensions` et activer le mode développeur.
3. Cliquer sur « Charger l'extension non empaquetée » et choisir le dossier décompressé.

Les onglets déjà ouverts doivent être rechargés.

Pour partir du code source, il faut aussi Node.js 24.

```bash
git clone https://github.com/alexandreromanini/palavra.git
cd palavra
npm ci
npm run build
```

Le dossier à charger est alors `dist`. Les tests se lancent avec `npm test`.

## Fonctionnement

La bulle s'ouvre quand on sélectionne jusqu'à six mots à la souris, ou au clavier avec Maj et les flèches. Elle se ferme avec Échap ou d'un clic ailleurs. Elle n'apparaît que sur du texte en portugais, d'après la langue déclarée par la page ou celle que Chrome détecte.

La traduction vient de l'[API Translator](https://developer.chrome.com/docs/ai/translator-api) intégrée à Chrome. Le navigateur télécharge son modèle au premier mot, ce qui peut prendre une minute, puis tout se passe sur l'ordinateur, même hors ligne. Cette API n'existe que sur les pages en HTTPS, donc l'extension ne s'active pas ailleurs.

Le modèle traduit le mot seul, sans regarder la phrase. Il se trompe parfois sur un mot isolé, et sélectionner l'expression entière donne souvent un meilleur résultat.

Chaque mot est enregistré avec sa traduction, la phrase où il se trouvait, la date et le nombre de recherches. Un mot cherché deux fois garde une seule fiche. Un mot que le traducteur ne connaît pas, ou qui s'écrit pareil en français, n'est pas enregistré.

L'icône de l'extension ouvre la liste, où l'on peut chercher un mot ou le supprimer. Le bouton « Exporter pour Anki » produit un fichier CSV qu'Anki importe directement, avec le portugais au recto et le français au verso.

Les révisions suivent le système de Leitner avec cinq boîtes. Une carte sue monte d'une boîte et revient après 1, 3, 7 puis 16 jours. Une carte à revoir retourne dans la première boîte et repasse dans la même séance.

## Confidentialité

Les mots restent dans le navigateur et l'extension n'envoie rien à un serveur. Le détail est dans [PRIVACY.md](PRIVACY.md).

## Licence

MIT, voir [LICENSE](LICENSE).
