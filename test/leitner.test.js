import test from 'node:test';
import assert from 'node:assert/strict';
import { aReviser, noter, prochaineEcheance } from '../src/leitner.js';

const soir = new Date(2026, 11, 21, 22, 30);
const carte = { mot: 'mata', boite: 1, echeance: 0 };

test('une carte sue monte d’une boîte et revient au début du jour prévu', () => {
  const demain = noter(carte, true, soir);
  assert.equal(demain.boite, 2);
  assert.equal(demain.echeance, new Date(2026, 11, 22).getTime());
  assert.equal(noter(demain, true, soir).echeance, new Date(2026, 11, 24).getTime());
});

test('la dernière boîte est un plafond', () => {
  const haute = noter({ ...carte, boite: 5 }, true, soir);
  assert.equal(haute.boite, 5);
  assert.equal(haute.echeance, new Date(2027, 0, 6).getTime());
});

test('une carte à revoir retombe en boîte 1 et passe en fin de file', () => {
  const ratee = noter({ ...carte, boite: 4 }, false, soir);
  assert.equal(ratee.boite, 1);
  const file = aReviser([ratee, { mot: 'rio', echeance: 5 }], soir.getTime());
  assert.deepEqual(file.map((f) => f.mot), ['rio', 'mata']);
});

test('aReviser laisse de côté les cartes à venir', () => {
  assert.deepEqual(aReviser([{ echeance: 11 }], 10), []);
  assert.equal(prochaineEcheance([{ echeance: 11 }, { echeance: 7 }]), 7);
  assert.equal(prochaineEcheance([]), null);
});
