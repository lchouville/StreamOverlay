// Decorations de la Saint-Valentin (coeur, fleche de Cupidon, arc, ruban) : fete a date fixe (14
// fevrier), active seulement dans la semaine autour (?valentin=0/1 force). Dessinees par le moteur
// partage, voir elements/deco-constellations.js (a charger avant celui-ci, avec dansFenetreDate).
const PALETTE_VALENTIN = ['#ff8fb3', '#ffb3c6', '#ff5c8a', '#ffd6e0'];

const FORMES_VALENTIN = {
  coeur: {
    w: 100, h: 90, principal: 4,
    pts: [
      [50, 20], [25, 5], [5, 25], [10, 50],       // 0-3 lobe gauche (0 = creux du haut)
      [50, 85],                                   // 4 pointe du bas (principal)
      [90, 50], [95, 25], [75, 5]                 // 5-7 lobe droit
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]]
  },
  fleche: {
    w: 90, h: 70, principal: 4,
    pts: [
      [10, 60], [18, 68], [18, 52],                // 0-2 empennage (queue de la fleche)
      [55, 32],                                    // 3 milieu de la hampe
      [82, 10],                                    // 4 pointe (principal)
      [68, 18], [78, 22]                           // 5-6 ailerons de la pointe
    ],
    liens: [[1, 0], [2, 0], [0, 3], [3, 4], [4, 5], [4, 6]]
  },
  arc: {
    // courbe en 5 points (au lieu de 2) pour que le ventre de l'arc se voie vraiment, corde tendue
    // tout droit de l'autre cote.
    w: 70, h: 100, principal: 0,
    pts: [
      [35, 50],                                            // 0 poignee (principal)
      [35, 5], [55, 15], [68, 35], [68, 65], [55, 85], [35, 95]  // 1-6 courbe de l'arc
    ],
    liens: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 0], [0, 6]]
  },
  ruban: {
    // deux boucles fermees (triangles) qui se rejoignent au noeud, plus les deux pans : un vrai noeud
    // de ruban, pas une etoile aplatie.
    w: 80, h: 50, principal: 2,
    pts: [
      [8, 8], [8, 42],                                     // 0-1 boucle gauche
      [40, 25],                                            // 2 noeud (principal)
      [72, 8], [72, 42],                                   // 3-4 boucle droite
      [30, 46], [50, 46]                                   // 5-6 les deux pans
    ],
    liens: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 2], [2, 3], [2, 5], [2, 6]]
  }
};

function spawnValentinConstellations(container) {
  const force = themeForce('valentin');
  if (force === false) return;
  if (force === null) {
    const q = new URLSearchParams(location.search).get('valentin');
    if (q === '0' || (q !== '1' && !dansFenetreDate(1, 14, 4))) return;    // 14 fevrier +/- 4 jours
  }
  const d = (forme, x, y, echelle) => dessinerFormeDeco(container, FORMES_VALENTIN, PALETTE_VALENTIN, '#ff5c8a', forme, x, y, echelle);
  // Memes zones que les decorations de Noel/Halloween (voir xmas-constellations.js) : haut, bas, et
  // colonne de droite, espacements et hauteurs irreguliers.
  d('coeur', 45, 10, 0.44);
  d('ruban', 240, 55, 0.5);
  d('fleche', 400, 8, 0.4);
  d('arc', 620, 50, 0.4);
  d('coeur', 850, 5, 0.34);
  d('ruban', 1080, 45, 0.44);
  d('fleche', 1300, 10, 0.36);
  d('coeur', 1520, 40, 0.3);
  d('arc', 1780, 10, 0.32);
  d('ruban', 70, 1015, 0.42);
  d('coeur', 300, 1005, 0.3);
  d('fleche', 540, 1025, 0.34);
  d('arc', 780, 1005, 0.3);
  d('coeur', 1000, 1020, 0.32);
  d('ruban', 1260, 1005, 0.4);
  d('fleche', 1500, 1018, 0.32);
  d('coeur', 1770, 1010, 0.3);
  d('ruban', 1560, 410, 0.4);
  d('arc', 1710, 570, 0.3);
  d('fleche', 1600, 730, 0.32);
  d('coeur', 1800, 890, 0.3);
}
