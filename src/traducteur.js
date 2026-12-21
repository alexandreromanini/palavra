const LANGUES = { sourceLanguage: 'pt', targetLanguage: 'fr' };

let traducteur = null;

// Chrome télécharge son modèle de traduction au premier appel, et seulement
// si l'utilisateur vient d'agir sur la page.
async function creer(surProgres) {
  const etat = await Translator.availability(LANGUES);
  if (etat === 'unavailable') throw new DOMException('', 'NotSupportedError');
  if (etat !== 'available' && !navigator.onLine) throw new DOMException('', 'NetworkError');

  return Translator.create({
    ...LANGUES,
    monitor(m) {
      m.addEventListener('downloadprogress', (e) => surProgres(e.loaded));
    },
  });
}

export async function traduire(mot, surProgres) {
  if (!('Translator' in self)) throw new DOMException('', 'NotSupportedError');
  traducteur ??= creer(surProgres);
  try {
    return (await (await traducteur).translate(mot)).trim();
  } catch (erreur) {
    traducteur = null;
    throw erreur;
  }
}

const MESSAGES = {
  NotSupportedError: 'La traduction du portugais n’est pas disponible ici. Il faut Chrome 138 ou plus récent, sur ordinateur.',
  NotAllowedError: 'Chrome attend un clic pour télécharger son modèle de traduction. Cliquez sur Réessayer.',
  NetworkError: 'Le modèle de traduction n’a pas pu être téléchargé. Vérifiez la connexion, puis réessayez.',
  QuotaExceededError: 'La sélection est trop longue pour le traducteur de Chrome. Choisissez un passage plus court.',
};

export function messageErreur(erreur) {
  return MESSAGES[erreur.name] ?? 'La traduction a échoué. Réessayez dans un instant.';
}
