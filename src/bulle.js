import styles from './bulle.css';

const MARGE = 8;

const feuille = new CSSStyleSheet();
feuille.replaceSync(styles);

let ouverte = null;

function element(balise, classe, texte = '') {
  const e = document.createElement(balise);
  e.className = classe;
  e.textContent = texte;
  return e;
}

export function ouvrir(mot, plage) {
  fermer();

  const hote = document.createElement('palavra-bulle');
  const racine = hote.attachShadow({ mode: 'closed' });
  racine.adoptedStyleSheets = [feuille];

  const bulle = element('div', 'bulle');
  bulle.lang = 'fr';
  bulle.setAttribute('role', 'dialog');
  bulle.setAttribute('aria-label', 'Traduction');

  const titre = element('p', 'mot', mot);
  titre.lang = 'pt';
  const contenu = element('div', 'contenu');
  contenu.setAttribute('role', 'status');

  const croix = element('button', 'fermer');
  croix.type = 'button';
  croix.setAttribute('aria-label', 'Fermer la traduction');
  const dessin = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dessin.setAttribute('width', '12');
  dessin.setAttribute('height', '12');
  dessin.setAttribute('aria-hidden', 'true');
  const trait = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  trait.setAttribute('d', 'M1 1l10 10M11 1L1 11');
  trait.setAttribute('stroke', 'currentColor');
  trait.setAttribute('stroke-width', '1.75');
  trait.setAttribute('stroke-linecap', 'round');
  dessin.append(trait);
  croix.append(dessin);
  croix.addEventListener('click', fermer);

  bulle.append(titre, contenu, croix);
  racine.append(bulle);

  // Les raccourcis et les clics de la page ne doivent pas réagir à la bulle.
  for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click', 'keydown', 'keyup']) {
    hote.addEventListener(type, (e) => e.stopPropagation());
  }

  // En popover, la bulle passe au-dessus des fenêtres modales de la page.
  hote.popover = 'manual';
  document.documentElement.append(hote);
  hote.showPopover();

  ouverte = { hote, bulle, contenu, plage, retour: null };
  placer();
  return ouverte;
}

export function fermer() {
  if (!ouverte) return;
  const { hote, retour } = ouverte;
  ouverte = null;
  hote.remove();
  retour?.focus({ preventScroll: true });
}

export function placer() {
  if (!ouverte) return;
  const { bulle, plage } = ouverte;
  const mot = plage.getBoundingClientRect();
  const { offsetWidth: l, offsetHeight: h } = bulle;
  const largeur = document.documentElement.clientWidth;

  const dessous = mot.bottom + MARGE;
  const haut = dessous + h > innerHeight && mot.top - MARGE - h >= 0 ? mot.top - MARGE - h : dessous;
  const gauche = Math.max(MARGE, Math.min(mot.left, largeur - l - MARGE));
  bulle.style.top = `${haut}px`;
  bulle.style.left = `${gauche}px`;
}

export function prendreFocus() {
  ouverte.retour = document.activeElement;
  ouverte.bulle.querySelector('button').focus({ preventScroll: true });
}

export const estOuverte = () => ouverte !== null;
export const contient = (evenement) => ouverte !== null && evenement.composedPath().includes(ouverte.hote);

export function afficherAttente({ contenu }, texte) {
  contenu.replaceChildren(element('p', 'resultat', texte));
  placer();
}

export function afficherTraduction({ contenu }, traduction, detail) {
  contenu.replaceChildren(element('p', 'resultat traduction', traduction), element('p', 'detail', detail));
  placer();
}

export function afficherErreur({ contenu }, message, reessayer) {
  contenu.replaceChildren(element('p', 'resultat', message));
  if (reessayer) {
    const bouton = element('button', 'reessayer', 'Réessayer');
    bouton.type = 'button';
    bouton.addEventListener('click', reessayer);
    contenu.append(bouton);
  }
  placer();
}
