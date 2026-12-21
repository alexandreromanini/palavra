const LETTRES_MAX = 60;
const MOTS_MAX = 6;
const EXTRAIT_MAX = 200;

const APPEL_DE_NOTE = /\[(?:nota )?\d+\]/g;
const INVISIBLES = /[\u00AD\u200B-\u200D\uFEFF]/g;

const phrases = new Intl.Segmenter('pt', { granularity: 'sentence' });

// Renvoie '' quand la sélection n'est ni un mot ni une courte expression.
export function nettoyer(selection) {
  if (selection.length > 300) return '';
  const mot = selection
    .normalize('NFC')
    .replace(INVISIBLES, '')
    .replace(APPEL_DE_NOTE, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

  if (!/\p{L}/u.test(mot)) return '';
  if (mot.length > LETTRES_MAX || mot.split(' ').length > MOTS_MAX) return '';
  return mot;
}

export function cle(mot) {
  return 'mot:' + mot.toLocaleLowerCase('pt');
}

export function memeMot(a, b) {
  return cle(a) === cle(b);
}

// Une phrase trop longue est coupée entre deux mots, autour de la position donnée.
function extrait(phrase, position) {
  if (phrase.length <= EXTRAIT_MAX) return phrase;
  const debut = Math.max(0, Math.min(position - EXTRAIT_MAX / 2, phrase.length - EXTRAIT_MAX));
  const fin = debut + EXTRAIT_MAX;
  let morceau = phrase.slice(debut, fin);
  if (debut > 0) morceau = morceau.replace(/^\S*\s+/, '…');
  if (fin < phrase.length) morceau = morceau.replace(/\s+\S*$/, '…');
  return morceau;
}

export function phraseAutour(texte, position) {
  // Une note collée au point ferait couper au milieu du crochet. Des espaces gardent les positions.
  const sansNotes = texte.replace(APPEL_DE_NOTE, (note) => ' '.repeat(note.length));
  const trouvee = phrases.segment(sansNotes).containing(position);
  if (!trouvee) return '';
  return extrait(trouvee.segment, position - trouvee.index)
    .replace(INVISIBLES, '')
    .replace(/\s+/g, ' ')
    // un tableur lirait une phrase qui commence par = + - @ comme une formule
    .replace(/^[\s=+@-]+/, '')
    .trim();
}

export function ficheApresRecherche(fiche, { mot, traduction, phrase }, maintenant = Date.now()) {
  if (fiche) return { ...fiche, recherches: fiche.recherches + 1 };
  return { mot, traduction, phrase, date: maintenant, recherches: 1, boite: 1, echeance: maintenant };
}

function sansAccents(texte) {
  return texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function filtrer(fiches, recherche) {
  const cherche = sansAccents(recherche.trim());
  return fiches
    .filter((f) => sansAccents(`${f.mot}\n${f.traduction}`).includes(cherche))
    .sort((a, b) => b.date - a.date);
}

const champCsv = (valeur) => (/[",\r\n]/.test(valeur) ? `"${valeur.replaceAll('"', '""')}"` : valeur);

// Colonnes dans l'ordre mot, traduction, phrase, date, recherches. Pas de ligne #columns,
// Anki laisserait le verso vide si les noms diffèrent de ceux de son type de note.
export function versCsv(fiches) {
  const lignes = fiches.map((f) =>
    [f.mot, f.traduction, f.phrase, new Date(f.date).toISOString().slice(0, 10), String(f.recherches)]
      .map(champCsv)
      .join(','));
  return ['#separator:Comma', '#html:false', ...lignes, ''].join('\n');
}
