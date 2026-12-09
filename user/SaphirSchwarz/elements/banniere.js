// Pastille "dernier X" (follow, sub, gift sub, don) : affiche le pseudo le plus recent, mis a jour en
// direct depuis le chat Twitch, et garde en memoire (localStorage, comme les lurkers de constellations.js)
// pour ne pas repartir a vide si la source OBS recharge la page. Partage entre les pages qui ouvrent la
// meme banniere (storage event), comme les lurkers.
//   initBanniere(cle, detecter) : cle = suffixe localStorage ('follow', 'sub', 'gift', 'don') ;
//   detecter(chaine, recevoir) branche les ecouteurs Twitch et appelle recevoir(pseudo, detail) a chaque evenement
//   (detail facultatif, ex. "10 bits", affiche a cote du titre).
//   Test manuel : ?user=Pseudo (affiche directement, sans ecouter le chat) ; ?chaine=... autre chaine.
// Necessite les elements .label (titre), .pseudo (texte) et .pill (flash a la reception) dans la page.
function initBanniere(cle, detecter) {
  const params = new URLSearchParams(location.search);
  const chaine = params.get('chaine') || 'saphirschwarz';
  const CLE = 'saphir-banniere-' + cle;
  const DEPOT = 'lchouville/StreamOverlay';
  const pseudoEl = document.querySelector('.pseudo'), pill = document.querySelector('.pill');
  const labelEl = document.querySelector('.label'), titre = labelEl.textContent;

  const charger = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
  const sauver = (pseudo, detail) => { try { localStorage.setItem(CLE, JSON.stringify({ pseudo, detail, maj: Date.now() })); } catch (e) { /* stockage indisponible : pas grave, juste pas garde */ } };
  const afficher = (pseudo, detail) => { labelEl.textContent = detail ? titre + ' · ' + detail : titre; pseudoEl.textContent = pseudo || '-'; pseudoEl.classList.toggle('vide', !pseudo); };

  const sauve = charger();
  afficher(sauve && sauve.pseudo, sauve && sauve.detail);
  addEventListener('storage', e => { if (e.key === CLE) { const s = charger(); if (s) afficher(s.pseudo, s.detail); } });

  function recevoir(pseudo, detail) {
    if (!pseudo) return;
    afficher(pseudo, detail); sauver(pseudo, detail);
    pill.classList.remove('pulse'); void pill.offsetWidth; pill.classList.add('pulse');
  }

  if (params.get('user')) { recevoir(params.get('user')); return; }   // test manuel, sans ecouter le chat

  // Pas encore de valeur locale (premier chargement sur ce navigateur/cette source OBS) : on recupere le dernier
  // connu enregistre dans ciel.json (branche ciel-data), seul endroit partage entre toutes les sources,
  // le localStorage lui etant propre a chacune. N'ecrase jamais une valeur locale deja presente.
  if (!sauve && typeof fetch === 'function') {
    fetch('https://raw.githubusercontent.com/' + DEPOT + '/ciel-data/ciel.json?t=' + Math.floor(Date.now() / 30000), { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(j => { const pseudo = j && j.dernier && j.dernier[cle]; if (pseudo && !charger()) { afficher(pseudo); sauver(pseudo); } })
      .catch(() => {});
  }

  detecter(chaine, recevoir);

  // Correction a la main (streamer ou modo) : "!sub Pseudo", ou "!sub" en reponse a un message de la personne
  // (meme chose avec !follow, !gift, !don, selon la banniere). Montant en bits facultatif : "!don Pseudo 10".
  ecouterChatTwitch(chaine, msg => {
    if (!msg.streamer && !msg.mod) return;
    const parent = msg.tags['reply-parent-display-name'];
    const mots = (parent ? msg.texte.replace(/^@\S+\s+/, '') : msg.texte).split(/\s+/);   // Twitch prefixe une reponse par "@pseudo "
    if (mots[0].toLowerCase() !== '!' + cle) return;
    let [, cible = '', montant = ''] = mots;
    if (parent && /^\d+$/.test(cible)) { montant = cible; cible = ''; }   // en reponse : "!don 10"
    cible = cible.replace(/^@/, '');
    const detail = cle === 'don' && /^\d+$/.test(montant) ? montant + ' bits' : '';
    if (!cible) recevoir(parent, detail);
    else if (/^\w{1,25}$/.test(cible)) recevoir(cible, detail);
  });
}
