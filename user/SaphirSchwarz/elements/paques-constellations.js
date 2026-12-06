// Decorations de Paques (oeuf, lapin, poussin, fleur) : fete a date mobile (calculee, voir datePaques
// dans deco-constellations.js), active seulement dans la semaine autour (?paques=0/1 force). Dessinees
// par le moteur partage, voir elements/deco-constellations.js (a charger avant celui-ci).
const PALETTE_PAQUES = ['#ffe28a', '#a8e6a3', '#9fd8ff', '#ffb3d9'];

const FORMES_PAQUES = {
  oeuf: {
    w: 70, h: 90, principal: 8,
    pts: [
      [35, 5], [58, 18], [65, 45], [58, 72], [35, 85], [12, 72], [5, 45], [12, 18],  // 0-7 contour
      [25, 30]                                                                        // 8 reflet (principal)
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]]
  },
  lapin: {
    // oreilles separees de la tete (un vrai creux entre les deux), tete bien ronde au milieu : avant les
    // oreilles se rejoignaient direct sur le corps, ca faisait un losange sans tete distincte.
    w: 70, h: 100, principal: 4,
    pts: [
      [20, 5], [30, 35], [40, 35], [50, 5],        // 0-3 oreilles (bases separees de la tete)
      [35, 42],                                     // 4 tete (principal)
      [18, 60], [52, 60],                           // 5-6 joues
      [22, 85], [48, 85],                           // 7-8 corps
      [35, 98]                                      // 9 bas
    ],
    liens: [[0, 1], [3, 2], [1, 4], [2, 4], [4, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 9]]
  },
  poussin: {
    // tete fermee (triangle + bec) reliee au corps par un seul cou, au lieu de deux traits qui
    // partaient de l'oeil vers le corps et se croisaient avec la tete (illisible, effet etoile).
    w: 65, h: 65, principal: 2,
    pts: [
      [30, 8],                                      // 0 sommet de la tete
      [46, 20],                                     // 1 pointe du bec
      [30, 24],                                      // 2 oeil (principal)
      [16, 16],                                      // 3 arriere de la tete
      [30, 34],                                      // 4 cou
      [14, 48], [46, 48],                            // 5-6 corps
      [22, 44],                                      // 7 petite aile
      [30, 62]                                       // 8 bas
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [4, 6], [5, 8], [6, 8], [5, 7]]
  },
  fleur: {
    w: 50, h: 100, principal: 0,
    pts: [
      [25, 20],                                      // 0 centre (principal)
      [10, 5], [40, 5], [25, 0],                      // 1-3 petales
      [25, 60], [15, 80], [25, 95]                    // 4-6 tige + feuille
    ],
    liens: [[1, 0], [2, 0], [3, 0], [0, 4], [4, 5], [4, 6]]
  }
};

function spawnPaquesConstellations(container) {
  const force = themeForce('paques');
  if (force === false) return;
  if (force === null) {
    const q = new URLSearchParams(location.search).get('paques');
    if (q === '0') return;
    if (q !== '1') {
      const p = datePaques(new Date().getFullYear());
      if (!dansFenetreDate(p.mois, p.jour, 4)) return;
    }
  }
  const d = (forme, x, y, echelle) => dessinerFormeDeco(container, FORMES_PAQUES, PALETTE_PAQUES, '#ffe28a', forme, x, y, echelle);
  // Memes zones que les decorations de Noel/Halloween (voir xmas-constellations.js) : haut, bas, et
  // colonne de droite, espacements et hauteurs irreguliers.
  d('oeuf', 50, 8, 0.4);
  d('fleur', 230, 50, 0.4);
  d('lapin', 400, 5, 0.32);
  d('poussin', 620, 55, 0.4);
  d('oeuf', 850, 10, 0.36);
  d('fleur', 1080, 45, 0.36);
  d('lapin', 1300, 8, 0.3);
  d('poussin', 1520, 45, 0.36);
  d('oeuf', 1780, 12, 0.38);
  d('fleur', 60, 1010, 0.38);
  d('lapin', 280, 1000, 0.28);
  d('poussin', 540, 1025, 0.36);
  d('oeuf', 780, 1005, 0.4);
  d('fleur', 1020, 1018, 0.34);
  d('lapin', 1260, 1003, 0.28);
  d('poussin', 1500, 1020, 0.34);
  d('oeuf', 1770, 1008, 0.36);
  d('fleur', 1560, 415, 0.34);
  d('lapin', 1700, 575, 0.26);
  d('poussin', 1600, 735, 0.3);
  d('oeuf', 1800, 895, 0.32);
}
