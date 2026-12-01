// Decorations de Noel fixes (sapin, cadeau, bonhomme de neige, sucre d'orge) : actives seulement en
// decembre (?neige=0/1 forcent comme pour la neige). Reparties en haut, en bas et dans la colonne de
// droite de l'ecran, zones toujours visibles meme quand le fond est masque par la zone de jeu (laquelle
// ne couvre jamais y<195, y>1005, ni x>1470). Dessinees par le moteur partage, voir
// elements/deco-constellations.js (a charger avant celui-ci).
const PALETTE_NOEL = ['#fff4dc', '#dfe9ff', '#9fc0ff', '#ffd98a'];

const FORMES_NOEL = {
  sapin: {
    w: 130, h: 160, principal: 0,
    pts: [
      [65, 5],                                                              // 0 etoile du sommet
      [45, 40], [85, 40], [55, 42], [75, 42],                               // 1-4 etage 1 (gauche, droite, creux)
      [30, 78], [100, 78], [48, 80], [82, 80],                              // 5-8 etage 2
      [15, 115], [115, 115], [42, 118], [88, 118],                         // 9-12 etage 3
      [65, 150]                                                             // 13 tronc
    ],
    // zigzag gauche puis droite, du sommet au tronc : silhouette de sapin, pas un simple quadrillage
    liens: [[0, 1], [1, 3], [3, 5], [5, 7], [7, 9], [9, 11], [11, 13], [0, 2], [2, 4], [4, 6], [6, 8], [8, 10], [10, 12], [12, 13]]
  },
  cadeau: {
    w: 80, h: 90, principal: 8,
    pts: [
      [10, 25], [70, 25], [70, 85], [10, 85],   // 0-3 boite
      [40, 25], [40, 85], [10, 55], [70, 55],   // 4-7 ruban
      [40, 12], [22, 2], [58, 2]                // 8-10 noeud (8 = point principal)
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [6, 7], [4, 8], [8, 9], [8, 10]]
  },
  bonhomme: {
    w: 110, h: 170, principal: 3,
    pts: [
      [55, 0], [40, 16], [70, 16],              // 0-2 chapeau (pointe, bord gauche/droit)
      [55, 28],                                 // 3 tete (point principal)
      [46, 42], [64, 42],                       // 4-5 cou (epaule gauche/droite)
      [25, 62], [85, 62],                       // 6-7 renflement de la poitrine
      [5, 55], [105, 55],                       // 8-9 bout des bras (branches)
      [40, 84], [70, 84],                       // 10-11 taille, resserree entre les deux boules
      [12, 118], [98, 118],                     // 12-13 renflement du ventre (le plus large)
      [55, 155]                                 // 14 base
    ],
    // deux boules (poitrine puis ventre, plus large) separees par une taille etroite : silhouette
    // de bonhomme de neige, pas un simple bonhomme-batonnet.
    liens: [[1, 0], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 7], [4, 8], [5, 9], [6, 10], [7, 11], [10, 12], [11, 13], [12, 14], [13, 14]]
  },
  sucreOrge: {
    w: 70, h: 90, principal: 6,
    pts: [
      [35, 85], [35, 55], [35, 30],             // 0-2 bas du baton, tout droit
      [37, 15], [45, 5],                        // 3-4 debut de la crosse
      [55, 2], [63, 10]                         // 5-6 haut de la crosse (6 = point principal)
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]
  }
};

function spawnXmasConstellations(container) {
  const force = themeForce('noel');
  if (force === false) return;
  if (force === null) {
    const neige = new URLSearchParams(location.search).get('neige');
    if (neige === '0' || (neige !== '1' && new Date().getMonth() !== 11)) return;
  }
  const d = (forme, x, y, echelle) => dessinerFormeDeco(container, FORMES_NOEL, PALETTE_NOEL, '#fff4dc', forme, x, y, echelle);
  // bande du haut (y<195, et y<75 pour x>1500 a cause du cadre cam) + bande du bas (y>1005) :
  // les deux restent visibles sur toutes les pages, meme quand la zone de jeu masque le centre.
  // Espacements et hauteurs irreguliers expres (pas de grille, pas de ligne) pour un fond plus naturel.
  d('sapin', 35, 8, 0.48);
  d('bonhomme', 210, 65, 0.4);
  d('cadeau', 330, 15, 0.36);
  d('sucreOrge', 620, 45, 0.44);
  d('cadeau', 700, 5, 0.34);
  d('sapin', 980, 60, 0.38);
  d('bonhomme', 1180, 10, 0.42);
  d('sucreOrge', 1410, 8, 0.46);
  d('cadeau', 1580, 38, 0.36);
  d('bonhomme', 1760, 15, 0.34);
  d('cadeau', 70, 1015, 0.38);
  d('sucreOrge', 260, 1003, 0.4);
  d('bonhomme', 520, 1030, 0.33);
  d('sapin', 740, 1003, 0.3);
  d('cadeau', 950, 1022, 0.4);
  d('sucreOrge', 1240, 1005, 0.36);
  d('bonhomme', 1480, 1018, 0.32);
  d('cadeau', 1760, 1008, 0.4);
  // Colonne de droite (x>1470, pas que le haut/bas) : la zone de jeu s'arrete a x=1470 (et la cam, quand
  // elle existe, a y=320), donc toute cette bande verticale reste visible du haut en bas -- utilisee
  // pour vraiment disperser au lieu de ne garder que deux bandes horizontales.
  d('sucreOrge', 1555, 400, 0.4);
  d('cadeau', 1710, 540, 0.36);
  d('bonhomme', 1590, 710, 0.3);
  d('sapin', 1810, 860, 0.3);
  d('cadeau', 1640, 940, 0.34);
}
