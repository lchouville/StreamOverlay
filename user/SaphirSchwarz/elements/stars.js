function spawnStarField(container, count) {
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 2 + 1;
    star.style.width = size + 'px';
    star.style.height = size + 'px';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    if (Math.random() < 0.2) star.classList.add('gold');
    if (Math.random() < 0.08) { star.classList.add('bright'); star.style.width = star.style.height = (size + 1.5) + 'px'; }
    star.style.animationDelay = (Math.random() * 3.2).toFixed(2) + 's';
    star.style.animationDuration = (2.4 + Math.random() * 2.4).toFixed(2) + 's';
    // Fluidite OBS : au-dela de 40, l'etoile reste fixe (140 qui scintillent font tomber le cadre sous 30 images/s).
    if (i >= 40) { star.style.animation = 'none'; star.style.opacity = '0.45'; }
    container.appendChild(star);
  }
}

// Etoile filante rare (toutes les 12 a 25 s), uniquement sur les grands fonds.
function spawnShootingStars(container) {
  const tir = () => {
    const s = document.createElement('div');
    s.className = 'shooting-star';
    s.style.left = Math.random() * 60 + '%';
    s.style.top = Math.random() * 40 + '%';
    s.addEventListener('animationend', () => s.remove());
    container.appendChild(s);
    setTimeout(tir, 12000 + Math.random() * 13000);
  };
  setTimeout(tir, 4000);
}

// Neige active seulement en decembre (desactivable avec ?neige=0, forcable avec ?neige=1). ?theme=<nom>
// (voir deco-constellations.js) est prioritaire : la neige ne suit alors que ce forçage ('noel' = oui,
// tout autre theme = non), pour tester un autre theme hors decembre sans neige qui traine.
function neigeActive() {
  const t = new URLSearchParams(location.search).get('theme');
  if (t) return t === 'noel';
  const neige = new URLSearchParams(location.search).get('neige');
  if (neige === '0') return false;
  if (neige === '1') return true;
  return new Date().getMonth() === 11;
}

// Neige : flocons qui tombent.
function spawnSnow(container, count) {
  if (!neigeActive()) return;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('div');
    flake.className = 'snowflake';
    const size = Math.random() * 3 + 2;
    flake.style.width = flake.style.height = size + 'px';
    flake.style.left = Math.random() * 100 + '%';
    flake.style.opacity = (0.4 + Math.random() * 0.5).toFixed(2);
    flake.style.animationDuration = (8 + Math.random() * 8).toFixed(2) + 's';
    flake.style.animationDelay = (-Math.random() * 16).toFixed(2) + 's';
    container.appendChild(flake);
  }
  // Tas de neige entasse en bas de l'ecran, bord irregulier (bosses aleatoires), petit a petit.
  spawnSnowDrift(container, 0, 1080, 1920);
}

// Dessine un tas de neige le long d'une ligne horizontale (y, de x a x+largeur), bord irregulier,
// qui s'entasse petit a petit depuis cette ligne (voir .snow-drift dans theme.css). canvas = taille du
// repere (1920x1080 par defaut ; passer la taille reelle du container pour une page plus petite, ex.
// le cadre du chat en 420x700).
// descend = true : le tas pointe vers le bas au lieu du haut (quand il n'y a pas de place au-dessus de la
// ligne de base, ex. le haut du cadre chat qui est aussi le haut de son propre canvas).
function spawnSnowDrift(container, x, y, largeur, canvas, descend) {
  canvas = canvas || { w: 1920, h: 1080 };
  const signe = descend ? 1 : -1;
  const NS = 'http://www.w3.org/2000/svg', n = Math.max(4, Math.round(largeur / 140)), pas = largeur / (n - 1);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + canvas.w + ' ' + canvas.h);
  svg.style.position = 'absolute'; svg.style.inset = '0'; svg.style.width = '100%'; svg.style.height = '100%';
  // Hauteur nulle aux deux bouts : le tas se fond dans la ligne de base au lieu de s'arreter net
  // (un a-pic a la verticale, moche surtout pres d'un coin arrondi).
  let y0 = y, d = 'M' + x + ',' + y + ' L' + x + ',' + y0.toFixed(1) + ' ';
  for (let i = 1; i < n; i++) {
    const py = i === n - 1 ? y : y + signe * (6 + Math.random() * 16);
    const px = x + i * pas, cx = px - pas / 2, cy = (y0 + py) / 2 + signe * (6 + Math.random() * 8);
    d += 'Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' + px.toFixed(1) + ',' + py.toFixed(1) + ' ';
    y0 = py;
  }
  d += 'L' + (x + largeur) + ',' + y + ' Z';
  const tas = document.createElementNS(NS, 'path');
  tas.setAttribute('d', d);
  tas.setAttribute('fill', '#eaf2ff');
  tas.setAttribute('opacity', '0.85');
  tas.classList.add(descend ? 'snow-drift-bas' : 'snow-drift');
  svg.appendChild(tas);
  container.appendChild(svg);
}

// Neige sur le dessus d'un cadre (jeu, cam, chat) + stalactites qui pendent de son bas, les deux se
// formant petit a petit. rect = {x, y, w, h} dans le repere de canvas (1920x1080 par defaut, voir
// spawnSnowDrift). Meme regle de decembre que spawnSnow (?neige=0/1).
function spawnSnowCadre(container, rect, canvas) {
  canvas = canvas || { w: 1920, h: 1080 };
  if (!neigeActive()) return;
  spawnSnowDrift(container, rect.x, rect.y, rect.w, canvas);
  spawnStalactites(container, rect.x, rect.y + rect.h, rect.w, canvas);
}

// Stalactites qui pendent petit a petit d'une ligne horizontale (y, de x a x+largeur). monte = true :
// poussent vers le haut au lieu du bas (quand il n'y a pas de place en dessous, ex. bas du cadre chat,
// qui est aussi le bas de son propre canvas) ; trou = [x0, x1] optionnel, zone a eviter (ex. etiquette).
function spawnStalactites(container, x, y, largeur, canvas, monte, trou) {
  canvas = canvas || { w: 1920, h: 1080 };
  const signe = monte ? -1 : 1;
  const NS = 'http://www.w3.org/2000/svg', m = Math.max(5, Math.round(largeur / 90));
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + canvas.w + ' ' + canvas.h);
  svg.style.position = 'absolute'; svg.style.inset = '0'; svg.style.width = '100%'; svg.style.height = '100%';
  for (let i = 0; i < m; i++) {
    const cx = x + (i + 0.5) * (largeur / m) + (Math.random() - 0.5) * 32;
    if (trou && cx > trou[0] && cx < trou[1]) continue;
    const longueur = 8 + Math.random() * 22, largeurPointe = 4 + Math.random() * 3, pointe = y + signe * longueur, mi = y + signe * longueur * 0.6;
    const stalactite = document.createElementNS(NS, 'path');
    stalactite.setAttribute('d', 'M' + (cx - largeurPointe).toFixed(1) + ',' + y + ' Q' + cx.toFixed(1) + ',' + mi.toFixed(1) + ' ' + cx.toFixed(1) + ',' + pointe.toFixed(1)
      + ' Q' + cx.toFixed(1) + ',' + mi.toFixed(1) + ' ' + (cx + largeurPointe).toFixed(1) + ',' + y + ' Z');
    stalactite.setAttribute('fill', '#eaf2ff');
    stalactite.setAttribute('opacity', (0.55 + Math.random() * 0.3).toFixed(2));
    stalactite.classList.add(monte ? 'icicle-grow-haut' : 'icicle-grow');
    stalactite.style.animationDelay = (Math.random() * 20).toFixed(1) + 's';
    svg.appendChild(stalactite);
  }
  container.appendChild(svg);
}
