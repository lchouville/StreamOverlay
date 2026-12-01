// Decorations du Nouvel An (feu d'artifice, horloge de minuit, coupe de champagne) : actives les deux
// premieres semaines de janvier (du 1er au 14), apres la periode de Noel (?nouvelan=0/1 force).
// Dessinees par le moteur partage, voir elements/deco-constellations.js (a charger avant celui-ci).
const PALETTE_NOUVELAN = ['#ffd700', '#fff4cc', '#ff9f43', '#dcdcff'];

const FORMES_NOUVELAN = {
  feuDartifice: {
    w: 90, h: 90, principal: 0,
    pts: [
      [45, 45],                                                              // 0 centre de l'eclat (principal)
      [45, 5], [75, 15], [85, 45], [75, 75], [45, 85], [15, 75], [5, 45], [15, 15]  // 1-8 rayons
    ],
    liens: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8]]
  },
  horloge: {
    // cadran en octogone (au lieu d'un losange a 4 pointes) pour lire un vrai cadran rond, grande
    // aiguille vers midi et petite aiguille legerement decalee (minuit : les deux presque superposees).
    w: 70, h: 70, principal: 0,
    pts: [
      [35, 35],                                                              // 0 centre (principal)
      [35, 8], [54, 16], [62, 35], [54, 54], [35, 62], [16, 54], [8, 35], [16, 16],  // 1-8 cadran
      [41, 18]                                                                // 9 petite aiguille (heures)
    ],
    liens: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1], [0, 1], [0, 9]]
  },
  champagne: {
    // coupe en V net (bord large qui se referme en pointe) au lieu d'un trait + cercle qui ne lisait pas
    // comme un verre.
    w: 50, h: 95, principal: 2,
    pts: [
      [5, 5], [45, 5],                      // 0-1 bord de la coupe
      [25, 35],                             // 2 fond de la coupe / bulle (principal)
      [25, 55], [25, 78],                   // 3-4 pied de la coupe
      [12, 90], [38, 90]                    // 5-6 base
    ],
    liens: [[0, 3], [1, 3], [3, 4], [4, 5], [4, 6]]
  }
};

function spawnNouvelAnConstellations(container) {
  const force = themeForce('nouvelan');
  if (force === false) return;
  if (force === null) {
    const q = new URLSearchParams(location.search).get('nouvelan');
    if (q === '0' || (q !== '1' && !(new Date().getMonth() === 0 && new Date().getDate() <= 14))) return;
  }
  const d = (forme, x, y, echelle) => dessinerFormeDeco(container, FORMES_NOUVELAN, PALETTE_NOUVELAN, '#ffd700', forme, x, y, echelle);
  // Memes zones que les decorations de Noel/Halloween (voir xmas-constellations.js) : haut, bas, et
  // colonne de droite, espacements et hauteurs irreguliers.
  d('feuDartifice', 50, 10, 0.42);
  d('horloge', 260, 55, 0.4);
  d('champagne', 440, 8, 0.34);
  d('feuDartifice', 680, 50, 0.36);
  d('horloge', 920, 5, 0.38);
  d('champagne', 1150, 50, 0.36);
  d('feuDartifice', 1380, 10, 0.34);
  d('horloge', 1580, 42, 0.36);
  d('champagne', 1800, 8, 0.32);
  d('horloge', 70, 1012, 0.36);
  d('champagne', 320, 1005, 0.32);
  d('feuDartifice', 560, 1020, 0.34);
  d('horloge', 800, 1005, 0.34);
  d('champagne', 1040, 1018, 0.3);
  d('feuDartifice', 1280, 1005, 0.32);
  d('horloge', 1520, 1015, 0.3);
  d('champagne', 1770, 1010, 0.3);
  d('feuDartifice', 1560, 415, 0.3);
  d('horloge', 1700, 575, 0.28);
  d('champagne', 1600, 735, 0.3);
}
