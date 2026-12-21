import { aReviser, noter, prochaineEcheance } from './leitner.js';
import { filtrer, versCsv } from './mots.js';
import { ecrire, lire, lireTout, supprimer } from './stockage.js';

const $ = (id) => document.getElementById(id);
const jour = new Intl.DateTimeFormat('fr', { dateStyle: 'long' });

let fiches = [];
let carte = null;

const enPopup = location.search === '?popup';
document.documentElement.classList.toggle('popup', enPopup);

function afficherPhrase(p, { phrase, mot }) {
  const debut = phrase.toLocaleLowerCase('pt').indexOf(mot.toLocaleLowerCase('pt'));
  if (debut < 0) {
    p.textContent = phrase;
    return;
  }
  const mark = document.createElement('mark');
  mark.textContent = phrase.slice(debut, debut + mot.length);
  p.replaceChildren(phrase.slice(0, debut), mark, phrase.slice(debut + mot.length));
}

function ligne(fiche) {
  const li = $('modele-mot').content.cloneNode(true).firstElementChild;
  li.querySelector('.pt').textContent = fiche.mot;
  li.querySelector('.fr').textContent = fiche.traduction;
  afficherPhrase(li.querySelector('.phrase'), fiche);
  const fois = fiche.recherches > 1 ? `cherché ${fiche.recherches} fois` : 'cherché une fois';
  li.querySelector('.infos').textContent = `Ajouté le ${jour.format(fiche.date)}, ${fois}`;

  const bouton = li.querySelector('.supprimer');
  bouton.setAttribute('aria-label', `Supprimer ${fiche.mot}`);
  bouton.addEventListener('click', () => retirer(fiche));
  return li;
}

function afficherListe() {
  const visibles = filtrer(fiches, $('recherche').value);
  $('liste').replaceChildren(...visibles.map(ligne));
  $('outils').hidden = fiches.length === 0;
  $('aucun-mot').hidden = fiches.length > 0;
  $('aucun-resultat').hidden = fiches.length === 0 || visibles.length > 0;
}

async function retirer(fiche) {
  await supprimer(fiche);
  const annuler = document.createElement('button');
  annuler.type = 'button';
  annuler.textContent = 'Annuler';
  annuler.addEventListener('click', async () => {
    await ecrire(fiche);
    $('annulation').replaceChildren();
    $('recherche').focus();
  });
  $('annulation').replaceChildren(`« ${fiche.mot} » a été supprimé.`, annuler);
  annuler.focus();
}

function exporter() {
  const url = URL.createObjectURL(new Blob([versCsv(fiches)], { type: 'text/csv' }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = 'palavra.csv';
  lien.click();
  setTimeout(URL.revokeObjectURL, 1000, url);
}

function montrerReponse(visible) {
  $('verso').hidden = !visible;
  $('retourner').hidden = visible;
  $('a-revoir').hidden = !visible;
  $('su').hidden = !visible;
}

function texteFin() {
  if (!fiches.length) return 'Aucune carte à réviser. Les mots traduits sur une page en portugais arrivent ici.';
  return `Rien à réviser pour l’instant. Prochaine carte le ${jour.format(prochaineEcheance(fiches))}.`;
}

function carteSuivante() {
  carte = aReviser(fiches)[0] ?? null;
  $('carte').hidden = !carte;
  $('fini').hidden = Boolean(carte);
  montrerReponse(false);

  if (!carte) {
    $('retourner').hidden = true;
    $('fini').textContent = texteFin();
    $('fini').focus();
    return;
  }
  $('recto').textContent = carte.mot;
  afficherPhrase($('recto-phrase'), carte);
  $('verso').textContent = carte.traduction;
  $('recto').focus();
}

async function repondre(su) {
  const fiche = await lire(carte.mot);
  if (fiche) await ecrire(noter(fiche, su));
  await charger();
  carteSuivante();
}

async function charger() {
  fiches = await lireTout();
  $('nb-mots').textContent = fiches.length;
  $('nb-reviser').textContent = aReviser(fiches).length;
  afficherListe();
}

function changerVue() {
  const reviser = location.hash === '#reviser';
  $('vue-mots').hidden = reviser;
  $('vue-reviser').hidden = !reviser;
  for (const lien of document.querySelectorAll('nav a')) {
    if ((lien.hash === '#reviser') === reviser) lien.setAttribute('aria-current', 'page');
    else lien.removeAttribute('aria-current');
  }
  if (reviser) carteSuivante();
}

$('recherche').addEventListener('input', afficherListe);
$('exporter').addEventListener('click', exporter);
$('retourner').addEventListener('click', () => {
  montrerReponse(true);
  $('verso').focus();
});
$('su').addEventListener('click', () => repondre(true));
$('a-revoir').addEventListener('click', () => repondre(false));
addEventListener('hashchange', changerVue);
chrome.storage.onChanged.addListener(charger);

await charger();
changerVue();
