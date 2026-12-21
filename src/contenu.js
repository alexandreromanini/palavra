import * as bulle from './bulle.js';
import { memeMot, nettoyer, phraseAutour } from './mots.js';
import { enregistrer, lire } from './stockage.js';
import { messageErreur, traduire } from './traducteur.js';

const CHAMPS = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

function parent(noeud) {
  return noeud.nodeType === Node.ELEMENT_NODE ? noeud : noeud.parentElement;
}

function blocAutour(noeud) {
  let bloc = parent(noeud);
  while (bloc.parentElement && getComputedStyle(bloc).display.startsWith('inline')) bloc = bloc.parentElement;
  return bloc;
}

// L'attribut lang manque ou ment sur beaucoup de sites, d'où la détection sur le texte.
async function estEnPortugais(bloc) {
  const langue = bloc.closest('[lang]')?.lang ?? '';
  if (/^pt\b/i.test(langue)) return true;

  let texte = bloc.textContent.slice(0, 1000);
  if (texte.trim().length < 40) texte = document.body.innerText.slice(0, 2000);
  const { languages } = await chrome.i18n.detectLanguage(texte);
  return languages[0]?.language === 'pt';
}

function positionDansBloc(bloc, plage) {
  const avant = document.createRange();
  avant.setStart(bloc, 0);
  avant.setEnd(plage.startContainer, plage.startOffset);
  return avant.toString().length;
}

async function chercher(mot, plage, phrase, auClavier) {
  const vue = bulle.ouvrir(mot, plage);
  if (auClavier) bulle.prendreFocus();
  bulle.afficherAttente(vue, 'Traduction en cours…');

  // L'extension vient d'être mise à jour et cet onglet garde l'ancien script.
  if (!chrome.runtime?.id) {
    bulle.afficherErreur(vue, 'L’extension a été mise à jour. Rechargez la page pour continuer.');
    return;
  }

  let traduction;
  try {
    const connue = await lire(mot);
    traduction = connue?.traduction ?? await traduire(mot, (part) => {
      bulle.afficherAttente(vue, `Premier usage sur cet ordinateur, téléchargement du modèle de traduction (${Math.round(part * 100)} %)`);
    });
  } catch (erreur) {
    bulle.afficherErreur(vue, messageErreur(erreur), () => chercher(mot, plage, phrase, auClavier));
    return;
  }

  // Le traducteur rend tel quel un mot qu'il ne connaît pas.
  if (!traduction || memeMot(traduction, mot)) {
    bulle.afficherErreur(vue, 'Pas de traduction trouvée. Le mot est inconnu du traducteur ou s’écrit pareil en français.');
    return;
  }

  try {
    const { recherches } = await enregistrer({ mot, traduction, phrase });
    bulle.afficherTraduction(vue, traduction, recherches > 1 ? `Cherché ${recherches} fois` : 'Ajouté à vos mots');
  } catch {
    bulle.afficherTraduction(vue, traduction, 'Le mot n’a pas pu être enregistré.');
  }
}

async function surSelection(auClavier) {
  const selection = getSelection();
  if (!selection.rangeCount || selection.isCollapsed) return;
  if (document.activeElement?.closest(CHAMPS) || parent(selection.anchorNode)?.closest(CHAMPS)) return;

  const mot = nettoyer(selection.toString());
  if (!mot) return;

  const plage = selection.getRangeAt(0).cloneRange();
  const bloc = blocAutour(plage.startContainer);
  const phrase = phraseAutour(bloc.textContent, positionDansBloc(bloc, plage));
  if (await estEnPortugais(bloc)) await chercher(mot, plage, phrase, auClavier);
}

// Sans isTrusted, une page pourrait simuler des sélections et remplir la liste.
let attente;

addEventListener('mouseup', (e) => {
  if (!e.isTrusted) return;
  // Au moment du mouseup, un clic sur une sélection ne l'a pas encore effacée.
  if (e.button === 0 && !bulle.contient(e)) attente = setTimeout(surSelection, 0, false);
}, true);

let selectionAuClavier = false;

addEventListener('keyup', (e) => {
  if (!e.isTrusted || e.key !== 'Shift' || !selectionAuClavier) return;
  selectionAuClavier = false;
  surSelection(true);
}, true);

addEventListener('pointerdown', (e) => {
  clearTimeout(attente);
  if (!bulle.contient(e)) bulle.fermer();
}, true);

addEventListener('keydown', (e) => {
  if (e.shiftKey && /^(Arrow|Home|End)/.test(e.key)) selectionAuClavier = true;
  if (e.key === 'Escape' && bulle.estOuverte()) {
    e.stopPropagation();
    bulle.fermer();
  }
}, true);

addEventListener('scroll', bulle.placer, { capture: true, passive: true });
addEventListener('resize', bulle.placer);
