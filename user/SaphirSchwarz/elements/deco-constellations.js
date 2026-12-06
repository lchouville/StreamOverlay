// Moteur partage par toutes les decorations saisonnieres fixes (Noel, Halloween, Saint-Valentin, Paques,
// Nouvel An) : silhouettes en forme de constellation (points relies par des traits a lueur, etoile
// principale avec halo scintillant, comme les constellations du chat), legeres et statiques. Chaque
// fichier de fete ne definit que ses formes (points/liens) et sa palette ; celui-ci dessine. A charger
// avant les fichiers de decoration saisonniere (xmas-, halloween-, valentin-, paques-, nouvelan-
// constellations.js).
//   formes = { nomForme: { w, h, principal, pts: [[x,y], ...], liens: [[i,j], ...] } }
//   palette = couleurs des etoiles secondaires (hash deterministe sur le nom de la forme)
//   couleurPrincipale = couleur de l'etoile/halo principal et du milieu de chaque trait
const NS_DECO = 'http://www.w3.org/2000/svg';
let idDeco = 0;

function hashDeco(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

function dessinerFormeDeco(container, formes, palette, couleurPrincipale, forme, x, y, echelle) {
  const def = formes[forme], id = 'dc' + (++idDeco);
  const couleur = i => palette[hashDeco(forme + i) % palette.length];
  const svg = document.createElementNS(NS_DECO, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + def.w + ' ' + def.h);
  svg.setAttribute('width', def.w * echelle);
  svg.setAttribute('height', def.h * echelle);
  svg.style.position = 'absolute';
  svg.style.left = x + 'px';
  svg.style.top = y + 'px';
  svg.style.opacity = '0.6';

  const defs = document.createElementNS(NS_DECO, 'defs');
  const halo = document.createElementNS(NS_DECO, 'radialGradient');
  halo.setAttribute('id', id);
  const s0 = document.createElementNS(NS_DECO, 'stop'); s0.setAttribute('offset', '0'); s0.setAttribute('stop-color', couleurPrincipale); s0.setAttribute('stop-opacity', '0.9');
  const s1 = document.createElementNS(NS_DECO, 'stop'); s1.setAttribute('offset', '1'); s1.setAttribute('stop-color', couleurPrincipale); s1.setAttribute('stop-opacity', '0');
  halo.appendChild(s0); halo.appendChild(s1); defs.appendChild(halo);

  def.liens.forEach(([a, b], j) => {
    const [x1, y1] = def.pts[a], [x2, y2] = def.pts[b], gid = id + 'l' + j;
    const grad = document.createElementNS(NS_DECO, 'linearGradient');     // trait teinte qui s'estompe pres de chaque etoile, vif au milieu
    grad.setAttribute('id', gid); grad.setAttribute('gradientUnits', 'userSpaceOnUse');
    grad.setAttribute('x1', x1); grad.setAttribute('y1', y1); grad.setAttribute('x2', x2); grad.setAttribute('y2', y2);
    [[0, couleur(a), 0.1], [0.5, couleurPrincipale, 0.85], [1, couleur(b), 0.1]].forEach(([off, col, op]) => {
      const st = document.createElementNS(NS_DECO, 'stop'); st.setAttribute('offset', off); st.setAttribute('stop-color', col); st.setAttribute('stop-opacity', op);
      grad.appendChild(st);
    });
    defs.appendChild(grad);
    const glow = document.createElementNS(NS_DECO, 'line');               // lueur large derriere le trait fin, comme les constellations du chat
    glow.setAttribute('x1', x1); glow.setAttribute('y1', y1); glow.setAttribute('x2', x2); glow.setAttribute('y2', y2);
    glow.setAttribute('stroke', couleurPrincipale); glow.setAttribute('stroke-width', '2.4'); glow.setAttribute('opacity', '0.16'); glow.setAttribute('stroke-linecap', 'round');
    svg.appendChild(glow);
    const l = document.createElementNS(NS_DECO, 'line');
    l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
    l.setAttribute('stroke', 'url(#' + gid + ')'); l.setAttribute('stroke-width', '0.9'); l.setAttribute('stroke-linecap', 'round');
    svg.appendChild(l);
  });
  svg.insertBefore(defs, svg.firstChild);

  def.pts.forEach(([px, py], i) => {
    const principal = i === def.principal;
    if (principal) {
      const h = document.createElementNS(NS_DECO, 'circle');
      h.setAttribute('cx', px); h.setAttribute('cy', py); h.setAttribute('r', 10); h.setAttribute('fill', 'url(#' + id + ')');
      h.classList.add('xmas-principal');                                 // meme scintillement pour toutes les fetes
      svg.appendChild(h);
    }
    const c = document.createElementNS(NS_DECO, 'circle');
    c.setAttribute('cx', px); c.setAttribute('cy', py);
    c.setAttribute('r', principal ? 3.4 : 1.3 + (hashDeco(forme + i + 'r') % 10) / 10 * 1);
    c.setAttribute('fill', principal ? couleurPrincipale : couleur(i));
    svg.appendChild(c);
    if (!principal) {                                                    // petit coeur blanc, comme les etoiles des constellations du chat
      const b = document.createElementNS(NS_DECO, 'circle');
      b.setAttribute('cx', px); b.setAttribute('cy', py); b.setAttribute('r', 0.6); b.setAttribute('fill', '#fff');
      svg.appendChild(b);
    }
  });

  container.appendChild(svg);
}

// true si la date du jour tombe a rayon jours (ou moins) de la date mois/jour (0-11 / 1-31) de cette
// annee. Utilise pour les fetes a date fixe sur quelques jours (Saint-Valentin, Paques) plutot qu'un
// mois entier (Noel, Halloween). Ne gere pas le chevauchement d'annee (pas besoin : aucune de ces
// fetes ne tombe pres du 31 decembre / 1er janvier).
// ?theme=<nom> force UN SEUL theme actif (pour tester hors periode sans attendre la bonne date),
// desactive tous les autres. Prioritaire sur les overrides individuels (?neige=, ?halloween=, ...) et
// sur la date. Renvoie true/false si ?theme= est present (force actif / force inactif), null sinon (pas
// de forçage : le fichier appelant garde sa propre logique de date / override individuel).
function themeForce(nom) {
  const t = new URLSearchParams(location.search).get('theme');
  return t ? t === nom : null;
}

function dansFenetreDate(mois, jour, rayon) {
  const maintenant = new Date(), cible = new Date(maintenant.getFullYear(), mois, jour);
  maintenant.setHours(0, 0, 0, 0);
  const jours = Math.round((maintenant - cible) / 86400000);
  return Math.abs(jours) <= rayon;
}

// Date de Paques (dimanche) pour une annee donnee : algorithme de Gauss/Meeus (calendrier gregorien).
// Renvoie { mois: 0-11, jour: 1-31 }, au format attendu par dansFenetreDate.
function datePaques(annee) {
  const a = annee % 19, b = Math.floor(annee / 100), c = annee % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31);                    // 3 = mars, 4 = avril
  const jour = ((h + l - 7 * m + 114) % 31) + 1;
  return { mois: mois - 1, jour };                                       // mois 0-11 pour new Date()
}
