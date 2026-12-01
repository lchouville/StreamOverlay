// Decorations de Noel fixes (sapin, cadeau, bonhomme de neige, sucre d'orge) : silhouettes en forme de
// constellation (points colores relies par des traits a lueur, etoile principale avec halo scintillant,
// comme les constellations du chat), legeres et statiques, actives seulement en decembre (?neige=0/1
// forcent comme pour la neige). Reparties en haut et en bas de l'ecran, zones toujours visibles meme
// quand le fond est masque par la zone de jeu (laquelle ne couvre jamais y<195 ni y>1005).
const NS_NOEL = 'http://www.w3.org/2000/svg';
const PALETTE_NOEL = ['#fff4dc', '#dfe9ff', '#9fc0ff', '#ffd98a'];
let idNoel = 0;

function hashNoel(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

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

function dessinerFormeNoel(container, forme, x, y, echelle) {
  const def = FORMES_NOEL[forme], id = 'xn' + (++idNoel);
  const couleur = i => PALETTE_NOEL[hashNoel(forme + i) % PALETTE_NOEL.length];
  const svg = document.createElementNS(NS_NOEL, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + def.w + ' ' + def.h);
  svg.setAttribute('width', def.w * echelle);
  svg.setAttribute('height', def.h * echelle);
  svg.style.position = 'absolute';
  svg.style.left = x + 'px';
  svg.style.top = y + 'px';
  svg.style.opacity = '0.6';

  const defs = document.createElementNS(NS_NOEL, 'defs');
  const halo = document.createElementNS(NS_NOEL, 'radialGradient');
  halo.setAttribute('id', id);
  const s0 = document.createElementNS(NS_NOEL, 'stop'); s0.setAttribute('offset', '0'); s0.setAttribute('stop-color', '#fff4dc'); s0.setAttribute('stop-opacity', '0.9');
  const s1 = document.createElementNS(NS_NOEL, 'stop'); s1.setAttribute('offset', '1'); s1.setAttribute('stop-color', '#fff4dc'); s1.setAttribute('stop-opacity', '0');
  halo.appendChild(s0); halo.appendChild(s1); defs.appendChild(halo);

  def.liens.forEach(([a, b], j) => {
    const [x1, y1] = def.pts[a], [x2, y2] = def.pts[b], gid = id + 'l' + j;
    const grad = document.createElementNS(NS_NOEL, 'linearGradient');     // trait teinte qui s'estompe pres de chaque etoile, doree au milieu
    grad.setAttribute('id', gid); grad.setAttribute('gradientUnits', 'userSpaceOnUse');
    grad.setAttribute('x1', x1); grad.setAttribute('y1', y1); grad.setAttribute('x2', x2); grad.setAttribute('y2', y2);
    [[0, couleur(a), 0.1], [0.5, '#f3e6b3', 0.85], [1, couleur(b), 0.1]].forEach(([off, col, op]) => {
      const st = document.createElementNS(NS_NOEL, 'stop'); st.setAttribute('offset', off); st.setAttribute('stop-color', col); st.setAttribute('stop-opacity', op);
      grad.appendChild(st);
    });
    defs.appendChild(grad);
    const glow = document.createElementNS(NS_NOEL, 'line');               // lueur large derriere le trait fin, comme les constellations du chat
    glow.setAttribute('x1', x1); glow.setAttribute('y1', y1); glow.setAttribute('x2', x2); glow.setAttribute('y2', y2);
    glow.setAttribute('stroke', '#9fc0ff'); glow.setAttribute('stroke-width', '2.4'); glow.setAttribute('opacity', '0.16'); glow.setAttribute('stroke-linecap', 'round');
    svg.appendChild(glow);
    const l = document.createElementNS(NS_NOEL, 'line');
    l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
    l.setAttribute('stroke', 'url(#' + gid + ')'); l.setAttribute('stroke-width', '0.9'); l.setAttribute('stroke-linecap', 'round');
    svg.appendChild(l);
  });
  svg.insertBefore(defs, svg.firstChild);

  def.pts.forEach(([px, py], i) => {
    const principal = i === def.principal;
    if (principal) {
      const h = document.createElementNS(NS_NOEL, 'circle');
      h.setAttribute('cx', px); h.setAttribute('cy', py); h.setAttribute('r', 10); h.setAttribute('fill', 'url(#' + id + ')');
      h.classList.add('xmas-principal');
      svg.appendChild(h);
    }
    const c = document.createElementNS(NS_NOEL, 'circle');
    c.setAttribute('cx', px); c.setAttribute('cy', py);
    c.setAttribute('r', principal ? 3.4 : 1.3 + (hashNoel(forme + i + 'r') % 10) / 10 * 1);
    c.setAttribute('fill', principal ? '#fff4dc' : couleur(i));
    svg.appendChild(c);
    if (!principal) {                                                     // petit coeur blanc, comme les etoiles des constellations du chat
      const b = document.createElementNS(NS_NOEL, 'circle');
      b.setAttribute('cx', px); b.setAttribute('cy', py); b.setAttribute('r', 0.6); b.setAttribute('fill', '#fff');
      svg.appendChild(b);
    }
  });

  container.appendChild(svg);
}

function spawnXmasConstellations(container) {
  const neige = new URLSearchParams(location.search).get('neige');
  if (neige === '0' || (neige !== '1' && new Date().getMonth() !== 11)) return;
  // bande du haut (y<195, et y<75 pour x>1500 a cause du cadre cam) + bande du bas (y>1005) :
  // les deux restent visibles sur toutes les pages, meme quand la zone de jeu masque le centre.
  // Espacements et hauteurs irreguliers expres (pas de grille, pas de ligne) pour un fond plus naturel.
  dessinerFormeNoel(container, 'sapin', 35, 8, 0.48);
  dessinerFormeNoel(container, 'bonhomme', 210, 65, 0.4);
  dessinerFormeNoel(container, 'cadeau', 330, 15, 0.36);
  dessinerFormeNoel(container, 'sucreOrge', 620, 45, 0.44);
  dessinerFormeNoel(container, 'cadeau', 700, 5, 0.34);
  dessinerFormeNoel(container, 'sapin', 980, 60, 0.38);
  dessinerFormeNoel(container, 'bonhomme', 1180, 10, 0.42);
  dessinerFormeNoel(container, 'sucreOrge', 1410, 8, 0.46);
  dessinerFormeNoel(container, 'cadeau', 1580, 38, 0.36);
  dessinerFormeNoel(container, 'bonhomme', 1760, 15, 0.34);
  dessinerFormeNoel(container, 'cadeau', 70, 1015, 0.38);
  dessinerFormeNoel(container, 'sucreOrge', 260, 1003, 0.4);
  dessinerFormeNoel(container, 'bonhomme', 520, 1030, 0.33);
  dessinerFormeNoel(container, 'sapin', 740, 1003, 0.3);
  dessinerFormeNoel(container, 'cadeau', 950, 1022, 0.4);
  dessinerFormeNoel(container, 'sucreOrge', 1240, 1005, 0.36);
  dessinerFormeNoel(container, 'bonhomme', 1480, 1018, 0.32);
  dessinerFormeNoel(container, 'cadeau', 1760, 1008, 0.4);
  // Colonne de droite (x>1470, pas que le haut/bas) : la zone de jeu s'arrete a x=1470 (et la cam, quand
  // elle existe, a y=320), donc toute cette bande verticale reste visible du haut en bas -- utilisee
  // pour vraiment disperser au lieu de ne garder que deux bandes horizontales.
  dessinerFormeNoel(container, 'sucreOrge', 1555, 400, 0.4);
  dessinerFormeNoel(container, 'cadeau', 1710, 540, 0.36);
  dessinerFormeNoel(container, 'bonhomme', 1590, 710, 0.3);
  dessinerFormeNoel(container, 'sapin', 1810, 860, 0.3);
  dessinerFormeNoel(container, 'cadeau', 1640, 940, 0.34);
}
