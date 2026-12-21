import { cle, ficheApresRecherche } from './mots.js';

// Une clé par mot, pour que deux onglets n'écrasent pas la liste l'un de l'autre.
export async function lire(mot) {
  const c = cle(mot);
  return (await chrome.storage.local.get(c))[c];
}

export async function lireTout() {
  return Object.values(await chrome.storage.local.get(null));
}

export function ecrire(fiche) {
  return chrome.storage.local.set({ [cle(fiche.mot)]: fiche });
}

export function supprimer(fiche) {
  return chrome.storage.local.remove(cle(fiche.mot));
}

export async function enregistrer(recherche) {
  const fiche = ficheApresRecherche(await lire(recherche.mot), recherche);
  await ecrire(fiche);
  return fiche;
}
