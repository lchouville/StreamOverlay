// Decorations d'Halloween fixes (citrouille, fantome, chauve-souris, toile) : actives seulement en
// octobre (?halloween=0/1 force comme ?neige=0/1 pour Noel). Reparties en haut, en bas et dans la
// colonne de droite de l'ecran. Dessinees par le moteur partage, voir elements/deco-constellations.js
// (a charger avant celui-ci).
const PALETTE_HALLOWEEN = ['#ffb366', '#ff8c42', '#b983ff', '#8fd14f'];

const FORMES_HALLOWEEN = {
  citrouille: {
    // plus large que haute (silhouette aplatie, caracteristique d'une citrouille) et tige bien marquee.
    w: 120, h: 85, principal: 9,
    pts: [
      [60, 2], [53, 14], [67, 14],                                  // 0-2 tige (bien marquee)
      [15, 28], [105, 28], [3, 50], [117, 50], [18, 72], [102, 72],  // 3-8 contour (large au milieu)
      [60, 48],                                                      // 9 lueur au centre (visage eclaire)
      [60, 80]                                                       // 10 bas
    ],
    liens: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 10], [8, 10]]
  },
  fantome: {
    w: 90, h: 110, principal: 0,
    pts: [
      [45, 5],                                                      // 0 sommet (principal)
      [20, 15], [70, 15],                                           // 1-2 tempes
      [10, 45], [80, 45],                                           // 3-4 epaules
      [10, 75], [80, 75],                                           // 5-6 flancs
      [10, 100], [30, 90], [50, 105], [70, 90], [90, 100]           // 7-11 bas ondule
    ],
    liens: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 6]]
  },
  chauveSouris: {
    // ailes en V echancre (pointe haute, creux, pointe exterieure basse) de chaque cote, deux
    // oreilles pointues sur la tete : silhouette de chauve-souris, pas un zigzag plat.
    w: 140, h: 75, principal: 2,
    pts: [
      [63, 10], [77, 10],                                           // 0-1 oreilles
      [70, 25],                                                     // 2 tete (principal)
      [58, 32],                                                     // 3 epaule gauche
      [25, 8], [35, 38], [2, 30],                                   // 4-6 aile gauche (pointe haute, creux, pointe exterieure)
      [55, 58],                                                     // 7 bas gauche du corps
      [82, 32],                                                     // 8 epaule droite
      [115, 8], [105, 38], [138, 30],                               // 9-11 aile droite (symetrique)
      [85, 58],                                                     // 12 bas droit du corps
      [70, 70]                                                      // 13 bas du corps
    ],
    liens: [
      [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 7],
      [2, 8], [8, 9], [9, 10], [10, 11], [8, 12], [7, 13], [12, 13]
    ]
  },
  toile: {
    // anneaux volontairement irreguliers (pas de vraie symetrie parfaite) : une toile, pas un flocon.
    w: 100, h: 100, principal: 0,
    pts: [
      [50, 52],                                                                       // 0 centre (araignee)
      [78, 48], [64, 24], [36, 30], [22, 54], [40, 75], [60, 70],                     // 1-6 anneau interieur
      [99, 44], [70, 4], [24, 12], [1, 58], [30, 97], [78, 90]                        // 7-12 anneau exterieur
    ],
    liens: [
      [0, 1], [1, 7], [0, 2], [2, 8], [0, 3], [3, 9], [0, 4], [4, 10], [0, 5], [5, 11], [0, 6], [6, 12],
      [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]
    ]
  }
};

function spawnHalloweenConstellations(container) {
  const force = themeForce('halloween');
  if (force === false) return;
  if (force === null) {
    const halloween = new URLSearchParams(location.search).get('halloween');
    if (halloween === '0' || (halloween !== '1' && new Date().getMonth() !== 9)) return;
  }
  const d = (forme, x, y, echelle) => dessinerFormeDeco(container, FORMES_HALLOWEEN, PALETTE_HALLOWEEN, '#ffb366', forme, x, y, echelle);
  // bande du haut (y<195, et y<75 pour x>1500 a cause du cadre cam) + bande du bas (y>1005) + colonne de
  // droite (x>1470, visible sur toute la hauteur) : voir xmas-constellations.js pour le detail des zones.
  // Espacements et hauteurs irreguliers expres (pas de grille, pas de ligne) pour un fond plus naturel.
  d('citrouille', 55, 12, 0.46);
  d('toile', 250, 60, 0.4);
  d('fantome', 420, 10, 0.4);
  d('chauveSouris', 680, 50, 0.4);
  d('citrouille', 920, 5, 0.36);
  d('fantome', 1150, 55, 0.34);
  d('chauveSouris', 1380, 15, 0.38);
  d('toile', 1560, 40, 0.36);
  d('citrouille', 1790, 10, 0.4);
  d('fantome', 60, 1010, 0.36);
  d('toile', 300, 1030, 0.38);
  d('chauveSouris', 540, 1003, 0.34);
  d('citrouille', 770, 1015, 0.4);
  d('fantome', 980, 1005, 0.34);
  d('toile', 1260, 1022, 0.36);
  d('chauveSouris', 1500, 1008, 0.34);
  d('citrouille', 1760, 1012, 0.36);
  d('fantome', 1560, 420, 0.32);
  d('toile', 1700, 580, 0.34);
  d('chauveSouris', 1600, 740, 0.3);
  d('citrouille', 1800, 900, 0.3);
}
