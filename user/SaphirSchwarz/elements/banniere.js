// Pastille "dernier X" (follow, sub, gift sub, don) : affiche le pseudo le plus recent, mis a jour en
// direct depuis le chat Twitch, et garde en memoire (localStorage, comme les lurkers de constellations.js)
// pour ne pas repartir a vide si la source OBS recharge la page. Partage entre les pages qui ouvrent la
// meme banniere (storage event), comme les lurkers.
//   initBanniere(cle, detecter) : cle = suffixe localStorage ('follow', 'sub', 'gift', 'don') ;
//   detecter(chaine, recevoir) branche les ecouteurs Twitch et appelle recevoir(pseudo) a chaque evenement.
//   Test manuel : ?user=Pseudo (affiche directement, sans ecouter le chat) ; ?chaine=... autre chaine.
// Necessite un element .pseudo (texte) et .pill (flash a la reception) dans la page.
function initBanniere(cle, detecter) {
  const params = new URLSearchParams(location.search);
  const chaine = params.get('chaine') || 'saphirschwarz';
  const CLE = 'saphir-banniere-' + cle;
  const DEPOT = 'lchouville/StreamOverlay';
  const pseudoEl = document.querySelector('.pseudo'), pill = document.querySelector('.pill');

  const charger = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
  const sauver = pseudo => { try { localStorage.setItem(CLE, JSON.stringify({ pseudo, maj: Date.now() })); } catch (e) { /* stockage indisponible : pas grave, juste pas garde */ } };
  const afficher = pseudo => { pseudoEl.textContent = pseudo || '-'; pseudoEl.classList.toggle('vide', !pseudo); };

  const sauve = charger();
  afficher(sauve && sauve.pseudo);
  addEventListener('storage', e => { if (e.key === CLE) { const s = charger(); if (s) afficher(s.pseudo); } });

  function recevoir(pseudo) {
    if (!pseudo) return;
    afficher(pseudo); sauver(pseudo);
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
  // (meme chose avec !follow, !gift, !don, selon la banniere).
  ecouterChatTwitch(chaine, msg => {
    if (!msg.streamer && !msg.mod) return;
    const parent = msg.tags['reply-parent-display-name'];
    const mots = (parent ? msg.texte.replace(/^@\S+\s+/, '') : msg.texte).split(/\s+/);   // Twitch prefixe une reponse par "@pseudo "
    if (mots[0].toLowerCase() !== '!' + cle) return;
    const cible = (mots[1] || '').replace(/^@/, '');
    if (!cible) recevoir(parent);
    else if (/^\w{1,25}$/.test(cible)) recevoir(cible);
  });
}
