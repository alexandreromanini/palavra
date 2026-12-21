// Jours d'attente avant de revoir une carte, de la boîte 1 à la boîte 5.
const JOURS = [0, 1, 3, 7, 16];

export function noter(fiche, su, maintenant = new Date()) {
  if (!su) return { ...fiche, boite: 1, echeance: maintenant.getTime() };

  const boite = Math.min(fiche.boite + 1, JOURS.length);
  const jour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + JOURS[boite - 1]);
  return { ...fiche, boite, echeance: jour.getTime() };
}

export function aReviser(fiches, maintenant = Date.now()) {
  return fiches.filter((f) => f.echeance <= maintenant).sort((a, b) => a.echeance - b.echeance);
}

export function prochaineEcheance(fiches) {
  return fiches.length ? Math.min(...fiches.map((f) => f.echeance)) : null;
}
