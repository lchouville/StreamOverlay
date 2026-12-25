// Box d'alerte animee. Necessite elements/stars.js et elements/alert-box.css.
const ALERT_ICONS = {
  follow:      '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M17 4l1.300 2.700 2.900.4-2.100 2 .5 2.900L17 10.700l-2.600 1.300.5-2.900-2.100-2 2.900-.4z" fill="#f3e6b3" fill-opacity=".3"/><path d="M13 11L3 21M10 8L3 15M16 14l-6 6"/></svg>',
  newfollower: '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/><path d="M19 8v6M16 11h6"/></svg>',
  gift:        '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="1"/><path d="M3 8h18v3H3zM12 8v13"/><path d="M12 8l-1.500-4.500L7 4.500M12 8l1.500-4.500L17 4.500"/><path d="M12 1l.8 1.700 1.700.3-1.300 1.200.4 1.800L12 5.200 10.400 6l.4-1.800L9.500 3l1.700-.3z" fill="#f3e6b3" stroke="none"/></svg>',
  sub:         '<svg viewBox="0 0 24 24" fill="#f3e6b3"><path d="M12 1.5c.7 5.2 2.3 8.5 8.5 10.5-6.2 2-7.8 5.3-8.5 10.5-.7-5.2-2.3-8.5-8.5-10.5C9.7 10 11.3 6.700 12 1.500z"/><circle cx="19.500" cy="4.500" r="1.300"/></svg>',
  resub:       '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5" fill="#f3e6b3" fill-opacity=".25"/><ellipse cx="12" cy="12" rx="10.500" ry="3.500" transform="rotate(-20 12 12)"/></svg>',
  cheer:       '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M15 9l4-1.500 1.500 4-1.500 4-4 1.500-4-1.500-1.500-4 1.500-4z" fill="#f3e6b3" fill-opacity=".25"/><path d="M9.500 10L2 3M8.500 14L2 12M11 16.500L5 21"/></svg>',
  raid:        '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c3.500 3 5 7 4 12h-8c-1-5 .5-9 4-12z"/><circle cx="12" cy="9" r="1.700"/><path d="M8 12l-3 4 3 .5M16 12l3 4-3 .5M10.500 18c0 1.500.500 3 1.500 4 1-1 1.500-2.500 1.500-4"/></svg>',
  streak:      '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.5 3.500-3 5.500-3 9.500a3 3 0 0 0 6 0c0-1-.4-1.800-1-2.500 3.200 1.500 5 4 5 7a7 7 0 0 1-14 0c0-6 5-8 7-14z" fill="#f3e6b3" fill-opacity=".25"/></svg>',
  points:      '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 7-8 13L4 9z" fill="#f3e6b3" fill-opacity=".25"/><path d="M4 9h16M9 9l3-7 3 7M9 9l3 13 3-13"/></svg>',
  anniv:       '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M2 21h20M4 16c2 2 4 2 5.300 0 1.400 2 4 2 5.400 0 1.300 2 3.300 2 5.300 0M8 11V8M12 11V8M16 11V8"/><path d="M8 4v1M12 4v1M16 4v1" stroke-width="2.500"/></svg>',
  donation:    '<svg viewBox="0 0 24 24" fill="none" stroke="#f3e6b3" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.4-1.3-2.5-3-2.5s-3 1-3 2.3c0 3 6 1.4 6 4.3 0 1.4-1.3 2.4-3 2.4s-3-1-3-2.4" stroke-linecap="round"/></svg>'
};

const ALERT_KINDS = {
  follow:      { label: 'Nouveau follow',   detail: () => 'Bienvenue dans la constellation !' },
  newfollower: { label: 'Nouveau follower', detail: () => 'Une nouvelle etoile rejoint le ciel' },
  gift:        { label: 'Gift sub',         detail: a => !a.live ? 'Merci pour le cadeau !' : a.recipient ? 'offre un sub a ' + a.recipient : a.amount > 1 ? a.amount + ' subs offerts a la communaute' : 'offre un sub' },
  sub:         { label: 'Nouveau sub',      detail: a => (a.plan ? a.plan + ' - ' : '') + 'Bienvenue a bord !' },
  resub:       { label: 'Resub',            detail: a => (a.months ? a.months + ' mois' : 'Merci') + (a.message ? ' - ' + a.message : ' de fidelite !') },
  cheer:       { label: 'Bits',             detail: a => a.amount + ' bits' + (a.message ? ' - ' + a.message : '') },
  raid:        { label: 'Raid',             detail: a => a.amount + ' viewers arrivent !' },
  streak:      { label: 'Serie de visionnage', detail: a => a.amount + ' visionnages de suite' + (a.points ? ' - +' + a.points + ' points' : '') },
  points:      { label: 'Points de chaine', detail: a => (a.reward || 'Recompense') + (a.amount ? ' - ' + a.amount + ' saphirs' : '') },
  anniv:       { label: 'Joyeux anniversaire', detail: a => a.age ? a.age + ' ans aujourd’hui !' : 'Toute la constellation te le souhaite !' },
  donation:    { label: 'Don',              detail: () => 'Merci pour ta generosite !' }
};

const ALERT_DEMO = {
  follow:      { type: 'follow', user: 'yuuki__vt' },
  newfollower: { type: 'newfollower', user: 'yuuki__vt' },
  gift:        { type: 'gift', user: 'Tiwi64', amount: 5 },
  sub:         { type: 'sub', user: 'StarGazer', plan: 'Tier 1', live: true },
  resub:       { type: 'resub', user: 'StarGazer', months: 7, message: 'Toujours la !', live: true },
  cheer:       { type: 'cheer', user: 'StarGazer', amount: 500, message: 'Cheer500', live: true },
  raid:        { type: 'raid', user: 'Yuuki', amount: 42, live: true },
  streak:      { type: 'streak', user: 'StarGazer', amount: 60, points: 450, live: true },
  points:      { type: 'points', user: 'StarGazer', reward: 'Stop au mots parasite', amount: 5000, live: true },
  anniv:       { type: 'anniv', user: 'StarGazer', age: 31, live: true },
  donation:    { type: 'donation', user: 'StarGazer', amount: 10, message: 'Merci pour le live !' }
};

const ALERT_DISPLAY_MS = Number(new URLSearchParams(location.search).get('ms')) || 6000;
const ALERT_GAP_MS = 400;

function _alertEsc(s) {
  const d = document.createElement('div');
  d.textContent = s == null ? '' : String(s);
  return d.innerHTML;
}

function _alertBurst(el) {
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    const angle = Math.random() * Math.PI * 2;
    const dist = 40 + Math.random() * 60;
    s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    s.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    s.style.animationDelay = (0.5 + Math.random() * 0.2) + 's';
    el.appendChild(s);
  }
}

// Taille du pseudo : 28 px, reduite pour les pseudos longs afin qu'ils tiennent dans la box.
function _alertTaille(nom) { const n = String(nom || '').length; return n <= 10 ? 28 : n <= 14 ? 23 : n <= 18 ? 18 : 15; }

// ---- alertes en direct depuis le chat Twitch (voir secondary-frame/alert/live.html) ----------------------------
const _PLANS = { 'Prime': 'Prime', '1000': 'Tier 1', '2000': 'Tier 2', '3000': 'Tier 3' };
// Message du chat -> alerte (bits), ou null.
function alerteDepuisMessage(msg) {
  return msg && msg.bits > 0 ? { type: 'cheer', live: true, user: msg.nom, amount: msg.bits, message: String(msg.texte || '').replace(/\b[A-Za-z]+\d+\b/g, '').trim().slice(0, 40) } : null;
}
// Follows sans jeton : le nombre de followers est lisible anonymement via le GraphQL interne de Twitch (non documente : peut
// casser). Le pseudo, lui, ne l'est plus (liste vide sans jeton) : on le prend s'il est fourni, sinon l'alerte est anonyme.
// Interroge toutes les `ms` ; la 1re mesure sert de base. onFollow({type:'follow',live,user}) une fois par nouveau follower.
function suivreFollows(chaine, onFollow, ms) {
  const requete = JSON.stringify({ query: 'query{user(login:' + JSON.stringify(String(chaine).toLowerCase()) + '){followers(first:5){totalCount edges{node{login displayName}}}}}' });
  let base = null;
  async function tour() {
    try {
      const r = await fetch('https://gql.twitch.tv/gql', { method: 'POST', headers: { 'Client-ID': 'kimne78kx3ncx6brgo4mv6wki5h1ko', 'Content-Type': 'application/json' }, body: requete });
      const f = ((await r.json()).data || {}).user;
      const total = f && f.followers && f.followers.totalCount;
      if (typeof total === 'number') {
        const noms = (f.followers.edges || []).map(e => e.node && (e.node.displayName || e.node.login)).filter(Boolean);
        if (base !== null && total > base) for (let i = 0; i < Math.min(total - base, 5); i++) onFollow({ type: 'follow', live: true, user: noms[i] || '' });
        base = total;
      }
    } catch (e) { /* reseau ou format change : on reessaie au tour suivant */ }
  }
  tour(); return setInterval(tour, ms || 15000);
}

// Follow annonce dans le chat par un bot (le chat Twitch ne l'annonce pas lui-meme) -> alerte avec le pseudo, ou null.
// Seuls les messages des bots listes comptent (n'importe qui pourrait ecrire "X vient de follow"). `motif` : regexp perso
// (1er groupe = pseudo) si le message du bot n'est pas reconnu.
const _BOTS_FOLLOW = ['streamelements', 'streamlabs', 'fossabot', 'nightbot', 'moobot', 'wizebot'];
const _MOTS_VIDES = /^(for|the|to|you|and|pour|le|la|les|un|une|merci|thanks|thank|follow|following|followed|suivre|suivi|nouveau|new|just|vient)$/i;
const _MOTIFS_FOLLOW = [
  /FOLLOW\(S\)[^\w@]*@?(\w{3,25})/i,                                         // Wizebot : "Nouveau FOLLOW(S) X, BIENVENUE ! (n followers)"
  /^@?(\w{3,25})\s+(?:vient de|just|has|is now|a )/i,                         // "X vient de follow", "X just followed"
  /(?:following|follow|followed|suivre|suivi)[^\w@]*@?(\w{3,25})\s*[!.]*\s*$/i,   // "Thanks for following, X!"
  /(?:merci|thanks|bienvenue|welcome)[, ]+(?:a |à |to )?@?(\w{3,25})/i            // "Merci X", "Welcome X"
];
function alerteFollowDepuisBot(msg, bots, motif) {
  if (!msg || !(bots || _BOTS_FOLLOW).includes(String(msg.login).toLowerCase()) || !/follow|suiv/i.test(msg.texte || '')) return null;
  const texte = String(msg.texte).trim();
  for (const m of (motif ? [motif] : _MOTIFS_FOLLOW)) {
    const r = m.exec(texte);
    if (r && r[1] && !_MOTS_VIDES.test(r[1])) return { type: 'follow', live: true, user: r[1] };
  }
  return null;
}

// Recompense de points de chaine annoncee par un bot (Wizebot : 'X a active "Recompense" pour 5000') -> alerte, ou null.
// Les points de chaine n'arrivent pas dans le chat Twitch sans jeton : on lit l'annonce du bot. `motif` : 1er groupe = pseudo, 2e = recompense, 3e = cout.
// Format actuel : X a active pour 5000 saphir "Recompense" pendant 5 minutes (groupes : pseudo, cout, recompense).
const _MOTIF_POINTS = /^\W*(?:ACTION\s+)?@?(\w{3,25}) a activ[eé] pour ([\d\s\u202f.,]+?)\s*\w*\s*[«"“]\s*(.+?)\s*[»"”]/i;
// Ancien format : X a active "Recompense" pour 5000 (groupes : pseudo, recompense, cout).
const _MOTIF_POINTS_ANCIEN = /^\W*(?:ACTION\s+)?@?(\w{3,25}) a activ[eé] [«"“]\s*(.+?)\s*[»"”](?: pendant \d+ ?\w+)? pour ([\d\s\u202f.,]+)/i;
function alerteRecompenseDepuisBot(msg, bots, motif) {
  if (!msg || !(bots || _BOTS_FOLLOW).includes(String(msg.login).toLowerCase())) return null;
  const texte = String(msg.texte || '').trim();
  let r = (motif || _MOTIF_POINTS).exec(texte);
  if (r && !motif) r = [r[0], r[1], r[3], r[2]];                                  // format actuel : reordonne en pseudo, recompense, cout
  else if (!r && !motif) r = _MOTIF_POINTS_ANCIEN.exec(texte);
  if (!r) return null;
  // Duree facultative ecrite dans le message ("... (10 min)" dans le nom de la recompense, ou "pendant 10 minutes") : lance le minuteur du chat.
  const d = /(\d+)\s*min/i.exec(texte), reward = String(r[2]).replace(/\s*[(\[]?\s*(?:pendant\s+)?\d+\s*min\w*\s*[)\]]?/i, '').trim();
  return { type: 'points', live: true, user: r[1], reward: reward.slice(0, 30), amount: parseInt(String(r[3]).replace(/\D/g, ''), 10) || 0, duree: d ? Math.min(+d[1], 180) * 60000 : 0 };
}

// Don annonce dans le chat par un bot (pas d'evenement Twitch natif pour un don) -> { user }, ou null.
// Meme principe que alerteFollowDepuisBot : seuls les bots listes comptent, `motif` pour un message non reconnu.
const _MOTIFS_DON = [
  /^@?(\w{3,25})\s+(?:just\s+)?(?:donated|tipped|a fait un don|a donn[eé])/i,          // "X donated $5", "X a fait un don"
  /(?:donation|don|tip)[^\w@]*(?:de |from |by )?@?(\w{3,25})/i                          // "Donation de X", "Tip from X"
];
function alerteDonDepuisBot(msg, bots, motif) {
  if (!msg || !(bots || _BOTS_FOLLOW).includes(String(msg.login).toLowerCase()) || !/don|tip/i.test(msg.texte || '')) return null;
  const texte = String(msg.texte).trim();
  for (const m of (motif ? [motif] : _MOTIFS_DON)) {
    const r = m.exec(texte);
    if (r && r[1] && !_MOTS_VIDES.test(r[1])) return { type: 'donation', live: true, user: r[1] };
  }
  return null;
}

// Annonce du chat (USERNOTICE) -> alerte, ou null. ev = { type, login, nom, texte, tags }.
function alerteDepuisEvenement(ev) {
  const t = ev.tags || {}, nom = ev.nom || ev.login || 'Anonyme';
  switch (ev.type) {
    case 'sub':    return { type: 'sub', live: true, user: nom, plan: _PLANS[t['msg-param-sub-plan']] || '' };
    case 'resub':  return { type: 'resub', live: true, user: nom, months: parseInt(t['msg-param-cumulative-months'], 10) || 0, message: String(ev.texte || '').slice(0, 40) };
    case 'subgift':
      if (t['msg-param-community-gift-id']) return null;                       // fait partie d'un lot : une seule alerte pour tout le lot
      return { type: 'gift', live: true, user: nom, recipient: t['msg-param-recipient-display-name'] || t['msg-param-recipient-user-name'] || '', amount: 1 };
    case 'submysterygift': return { type: 'gift', live: true, user: nom, amount: parseInt(t['msg-param-mass-gift-count'], 10) || 1 };
    case 'anonsubgift': return { type: 'gift', live: true, user: 'Anonyme', recipient: t['msg-param-recipient-display-name'] || '', amount: 1 };
    case 'anonsubmysterygift': return { type: 'gift', live: true, user: 'Anonyme', amount: parseInt(t['msg-param-mass-gift-count'], 10) || 1 };
    case 'raid':   return { type: 'raid', live: true, user: t['msg-param-displayName'] || nom, amount: parseInt(t['msg-param-viewerCount'], 10) || 0 };
    case 'viewermilestone':                                                   // serie de visionnage (watch streak) atteinte
      if (t['msg-param-category'] !== 'watch-streak') return null;
      return { type: 'streak', live: true, user: nom, amount: parseInt(t['msg-param-value'], 10) || 0, points: parseInt(t['msg-param-copoReward'], 10) || 0 };
    default: return null;
  }
}

// ---- arrivee "spatiale" des alertes en direct : le stage fait 700x240, la box (350x80) est au centre ----------------
const _IMPACT = [215, 120];                                   // centre de l'icone dans le stage
// Corps celeste qui fonce vers l'impact depuis (dx,dy) (decalage par rapport a l'impact). Retire de lui-meme a la fin.
function _alertComete(stage, o) {
  const len = o.tail || 150, h = o.size || 8, rot = Math.atan2(-o.dy, -o.dx);
  const c = document.createElement('div');
  c.className = 'comete';
  c.style.cssText = 'left:' + (_IMPACT[0] - len) + 'px;top:' + (_IMPACT[1] - h / 2) + 'px;width:' + len + 'px;height:' + h + 'px;--h:' + h + 'px;--c:' + (o.color || '#f3e6b3') +
    ';--fx:' + o.dx + 'px;--fy:' + o.dy + 'px;--r:' + rot + 'rad;animation-duration:' + (o.dur || 0.9) + 's;animation-delay:' + (o.delay || 0) + 's';
  stage.appendChild(c);
  setTimeout(() => c.remove(), ((o.dur || 0.9) + (o.delay || 0)) * 1000 + 100);
}
// Choregraphie par type : renvoie la duree avant l'impact (ms).
function _alertArrivee(stage, a) {
  const alea = (m) => (Math.random() - 0.5) * m;
  switch (a.type) {
    case 'sub':   _alertComete(stage, { dx: -230, dy: -150, tail: 170, size: 7 }); return 900;
    case 'resub': _alertComete(stage, { dx: 240, dy: -140, tail: 190, size: 7, color: '#b9a2ff' });
                  _alertComete(stage, { dx: 200, dy: -170, tail: 110, size: 4, color: '#f3e6b3', delay: 0.12 }); return 1000;
    case 'anniv':
    case 'gift': {                                            // pluie de meteores, plus fournie pour un gros lot
      const n = Math.min(3 + (a.amount || 1), 9);
      for (let i = 0; i < n; i++) _alertComete(stage, { dx: -200 + alea(120), dy: -170 + alea(90), tail: 90 + Math.random() * 70, size: 3 + Math.random() * 3, color: '#9fe0ff', delay: i * 0.1, dur: 0.7 });
      return 700 + n * 100;
    }
    case 'follow': _alertComete(stage, { dx: -240, dy: 20, tail: 160, size: 5, color: '#e8f4ff', dur: 0.8 }); return 800;   // etoile filante rasante
    case 'streak': _alertComete(stage, { dx: 250, dy: 120, tail: 200, size: 6, color: '#ffc46b', dur: 1 });          // comete doree montante : la flamme de la serie
                   _alertComete(stage, { dx: 210, dy: 150, tail: 120, size: 3, color: '#f3e6b3', dur: 1, delay: 0.1 }); return 1000;
    case 'points': _alertComete(stage, { dx: -240, dy: 140, tail: 170, size: 6, color: '#b9a2ff', dur: 0.9 }); return 900;       // comete violette montante
    case 'cheer': _alertComete(stage, { dx: -250, dy: -190, tail: 150, size: 16, color: '#ff8a3d', dur: 0.8 }); return 800;   // meteorite
    case 'raid': {                                            // flotte de cometes venues de partout
      for (let i = 0; i < 9; i++) { const ang = i / 9 * Math.PI * 2 + alea(0.4), r = 300; _alertComete(stage, { dx: Math.cos(ang) * r, dy: Math.sin(ang) * r, tail: 120, size: 5, color: i % 2 ? '#f3e6b3' : '#b9a2ff', delay: i * 0.08, dur: 0.8 }); }
      return 1500;
    }
  }
  return 0;
}
// Onde de choc a l'impact.
function _alertImpact(stage, a) {
  const o = document.createElement('div');
  o.className = 'impact' + (a.type === 'cheer' ? ' feu' : '');
  o.style.left = _IMPACT[0] + 'px'; o.style.top = _IMPACT[1] + 'px';
  stage.appendChild(o);
  setTimeout(() => o.remove(), 1400);
}

// Joue une alerte dans `stage` (element positionne 350x80, ou 700x240 pour une alerte en direct), appelle `done` a la fin.
function playAlert(stage, a, done) {
  const kind = ALERT_KINDS[a.type];
  const el = document.createElement('div');
  el.className = 'alert';
  el.innerHTML =
    '<div class="star-field"></div>' +
    `<div class="icon-circle">${ALERT_ICONS[a.type]}</div>` +
    '<div class="content">' +
      `<div class="kind">${_alertEsc(kind.label)}</div>` +
      `<div class="slot">${a.live ? `<div class="user" style="font-size:${_alertTaille(a.user || 'Une nouvelle etoile')}px">${_alertEsc(a.user || 'Une nouvelle etoile')}</div>` : ''}</div>` +
      `<div class="detail">${_alertEsc(kind.detail(a))}</div>` +
    '</div>';
  if (a.live) el.classList.add('live');
  stage.appendChild(el);
  spawnStarField(el.querySelector('.star-field'), 16);
  // scintillement bref : chaque etoile finit avant 3,2 s, ensuite la box est totalement fixe
  el.querySelectorAll('.star').forEach(s => {
    s.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's';
    s.style.animationDuration = (1.2 + Math.random() * 0.8).toFixed(2) + 's';
  });
  // alerte en direct : un corps celeste arrive, la box apparait a l'impact ; sinon elle apparait tout de suite
  const attente = a.live ? _alertArrivee(stage, a) : 0;
  setTimeout(() => {
    if (a.live) { _alertImpact(stage, a); el.classList.add('apparait'); }
    _alertBurst(el);
    el.classList.add('in');
  }, attente);
  if (a.live) setTimeout(() => el.classList.add('sort'), attente + ALERT_DISPLAY_MS - 500);
  setTimeout(() => {
    el.remove();
    if (done) done();
  }, attente + ALERT_DISPLAY_MS);
}

// File d'attente : retourne pushAlert(a). Une alerte a la fois.
function createAlertQueue(stage) {
  const queue = [];
  let busy = false;
  function next() {
    const a = queue.shift();
    if (!a) { busy = false; return; }
    playAlert(stage, a, () => setTimeout(next, ALERT_GAP_MS));
  }
  return function pushAlert(a) {
    if (!a || !ALERT_KINDS[a.type]) return;
    queue.push(a);
    if (!busy) { busy = true; next(); }
  };
}
