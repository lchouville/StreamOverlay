// Bannieres "dernier follow / sub / sub offert / don" integrees a un cadre principal (1920x1080), au centre du haut de l'ecran.
// "!banner follow sub subgift donnator" (modos, streamer, ElweCelebrindal) : choisit les bannieres et leur ordre (liste gardee dans le localStorage,
// sans limite de duree). "!banner on|off" les affiche ou les cache (voir affichage.js, charge par chaque banniere). ?banner=0 desactive tout.
// Charger apres twitch-chat.js.
(function () {
  if (new URLSearchParams(location.search).get('banner') === '0') return;
  var TYPES = { follow: 'newfollower', sub: 'sub', subgift: 'gift', donnator: 'donation' }, CLE = 'saphir-banner-liste', MAX = 4;   // 4 bannieres au maximum a l'ecran (largeur du jeu), meme si d'autres types s'ajoutent
  var etat = { liste: ['follow', 'sub', 'subgift', 'donnator'], ts: 0 }, frames = {};
  try { var j = JSON.parse(localStorage.getItem(CLE)); if (j && Array.isArray(j.liste)) etat = j; } catch (e) { /* stockage indisponible */ }

  function cadre(k) {
    if (!frames[k]) {
      var f = frames[k] = document.createElement('iframe');
      f.src = '../secondary-frame/banner/' + TYPES[k] + '.html' + location.search; f.title = 'Banniere ' + k;
      f.style.cssText = 'position:absolute;top:0;width:320px;height:114px;border:0;background:transparent';
      document.body.appendChild(f);
    }
    return frames[k];
  }
  function placer() {   // centrees sur la zone de jeu (x = 760), 340 px par banniere
    var debut = 760 - (etat.liste.length * 340 - 20) / 2;
    Object.keys(TYPES).forEach(function (k) { if (frames[k]) frames[k].style.display = 'none'; });
    etat.liste.forEach(function (k, i) { var f = cadre(k); f.style.display = ''; f.style.left = (debut + i * 340) + 'px'; });
  }
  function message(msg) {
    var c = /^!banner\s+(\S.*)$/i.exec(msg.texte || '');
    if (!c || (!msg.mod && !msg.streamer && msg.login !== 'elwecelebrindal') || msg.ts <= (etat.ts || 0)) return;
    var mots = c[1].toLowerCase().split(/\s+/);
    if (mots.length === 1 && (mots[0] === 'on' || mots[0] === 'off')) return;   // affichage.js
    if (!mots.every(function (m) { return TYPES[m]; })) return;                  // un nom inconnu : commande ignoree
    etat = { liste: mots.filter(function (m, i) { return mots.indexOf(m) === i; }).slice(0, MAX), ts: msg.ts };   // au-dela de MAX : les premiers sont gardes
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ }
    placer();
  }
  etat.liste = etat.liste.filter(function (k) { return TYPES[k]; }).slice(0, MAX);   // liste enregistree : types disparus ecartes
  placer();
  var chaine = new URLSearchParams(location.search).get('chaine') || 'saphirschwarz';
  ecouterChatTwitch.historique(chaine, message);
  ecouterChatTwitch(chaine, message);
})();
