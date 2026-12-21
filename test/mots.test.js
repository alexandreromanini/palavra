import test from 'node:test';
import assert from 'node:assert/strict';
import { cle, ficheApresRecherche, filtrer, memeMot, nettoyer, phraseAutour, versCsv } from '../src/mots.js';

test('nettoyer retire la ponctuation, les notes et les espaces en trop', () => {
  assert.equal(nettoyer('  «floresta», '), 'floresta');
  assert.equal(nettoyer('mata[12]'), 'mata');
  assert.equal(nettoyer('de\n  repente'), 'de repente');
  assert.equal(nettoyer('desen\u00ADvolvimento'), 'desenvolvimento');
  assert.equal(nettoyer('guarda-chuva'), 'guarda-chuva');
  assert.equal(nettoyer("copo d'água!"), "copo d'água");
  assert.equal(nettoyer('um dois três quatro cinco seis'), 'um dois três quatro cinco seis');
  assert.equal(nettoyer('a'.repeat(60)).length, 60);
});

test('nettoyer refuse ce qui n’est pas un mot ou une courte expression', () => {
  assert.equal(nettoyer(''), '');
  assert.equal(nettoyer(' ... '), '');
  assert.equal(nettoyer('1987'), '');
  assert.equal(nettoyer('um dois três quatro cinco seis sete'), '');
  assert.equal(nettoyer('a'.repeat(61)), '');
});

test('un mot décomposé ou en majuscules donne la même clé', () => {
  assert.equal(cle(nettoyer('Coração')), cle(nettoyer('corac\u0327a\u0303o')));
  assert.ok(memeMot('ÁGUA', 'água'));
  assert.ok(!memeMot('avó', 'avô'));
});

test('chercher deux fois un mot augmente le compteur et garde le reste', () => {
  const premiere = ficheApresRecherche(undefined, { mot: 'mata', traduction: 'forêt', phrase: 'A mata.' }, 1000);
  assert.deepEqual(premiere, {
    mot: 'mata', traduction: 'forêt', phrase: 'A mata.', date: 1000, recherches: 1, boite: 1, echeance: 1000,
  });

  const revue = { ...premiere, boite: 3, echeance: 9000 };
  const seconde = ficheApresRecherche(revue, { mot: 'Mata', traduction: 'bois', phrase: 'Outra mata.' }, 2000);
  assert.deepEqual(seconde, { ...revue, recherches: 2 });
});

test('phraseAutour isole la phrase qui contient la sélection', () => {
  const texte = 'O dia nasceu. A floresta[3]  é densa. Chove muito.';
  assert.equal(phraseAutour(texte, texte.indexOf('floresta')), 'A floresta é densa.');
  assert.equal(phraseAutour('A mata é densa.[1] Chove muito.', 2), 'A mata é densa.');
  assert.equal(phraseAutour('=SOMA(A1) é uma fórmula.', 1), 'SOMA(A1) é uma fórmula.');
  assert.equal(phraseAutour('', 0), '');
});

test('phraseAutour garde le mot cherché quand la phrase est très longue', () => {
  const longue = `${'antes '.repeat(60)}qualidade ${'depois '.repeat(60)}fim.`;
  const extrait = phraseAutour(longue, longue.indexOf('qualidade'));
  assert.match(extrait, /^…antes .* qualidade depois .*depois…$/);
  assert.ok(extrait.length <= 200);
  assert.match(phraseAutour(longue, longue.indexOf('fim')), /^…depois .* fim\.$/);
});

test('filtrer ignore les accents, cherche dans les deux langues et trie du plus récent au plus ancien', () => {
  const fiches = [
    { mot: 'coração', traduction: 'cœur', date: 1 },
    { mot: 'floresta', traduction: 'forêt', date: 2 },
  ];
  assert.deepEqual(filtrer(fiches, 'coracao').map((f) => f.mot), ['coração']);
  assert.deepEqual(filtrer(fiches, 'Foret').map((f) => f.mot), ['floresta']);
  assert.deepEqual(filtrer(fiches, ' ').map((f) => f.mot), ['floresta', 'coração']);
});

test('versCsv échappe les virgules, les guillemets et les retours à la ligne', () => {
  const csv = versCsv([{
    mot: 'mata', traduction: 'forêt, bois', phrase: 'A "mata"\natlântica', date: Date.UTC(2026, 11, 21), recherches: 2,
  }]);
  assert.equal(csv, [
    '#separator:Comma',
    '#html:false',
    'mata,"forêt, bois","A ""mata""\natlântica",2026-12-21,2',
    '',
  ].join('\n'));
});
