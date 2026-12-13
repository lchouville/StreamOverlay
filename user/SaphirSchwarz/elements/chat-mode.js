// Mode d'affichage : "!mode normal" / "!mode lent" / "!mode ciel" (modos, streamer et ElweCelebrindal).
//   normal : constellations flottantes partout ; lent : elles flottent seulement dans le petit cadre (scene chat) ;
//   ciel : le petit cadre montre le ciel des viewers, sans constellations flottantes. Garde 12 h dans le localStorage.
// Charger apres twitch-chat.js ; ChatMode.init(appliquer) appelle appliquer('normal' | 'lent' | 'ciel') au chargement et a chaque changement.
var ChatMode = (function () {
  var SESSION = 12 * 3600000, mode = {}, appliquer = null;
  try { mode = JSON.parse(localStorage.getItem('saphir-mode')) || {}; } catch (e) { /* stockage indisponible */ }
  function actuel() { return mode.nom && Date.now() - mode.ts < SESSION ? mode.nom : 'normal'; }

  function message(msg) {
    var c = /^!mode\s+(normal|lent|ciel)\s*$/i.exec(msg.texte || ''), ts = msg.ts || Date.now();
    if (!c || (!msg.mod && !msg.streamer && msg.login !== 'elwecelebrindal')) return;
    if (ts <= (mode.ts || 0) || Date.now() - ts >= SESSION) return;   // historique rejoue : deja pris en compte
    var avant = actuel();
    mode = { nom: c[1].toLowerCase(), ts: ts };
    try { localStorage.setItem('saphir-mode', JSON.stringify(mode)); } catch (e) { /* stockage indisponible */ }
    if (actuel() !== avant) appliquer(actuel());
  }

  return {
    message: message,
    init: function (f) {
      appliquer = f;
      appliquer(actuel());
      var chaine = new URLSearchParams(location.search).get('chaine') || 'saphirschwarz';
      ecouterChatTwitch.historique(chaine, message);
      ecouterChatTwitch(chaine, message);
    }
  };
})();
