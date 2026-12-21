// Affiche ou cache toute la page d'une source OBS : "!chat on|off", "!alerte on|off", "!banniere on|off" (modos, streamer et ElweCelebrindal).
// Etat garde 12 h dans le localStorage ; l'historique rejoue ne compte qu'une fois. La page continue d'ecouter le chat (rien n'est perdu).
// Charger apres twitch-chat.js ; Affichage.init('chat' | 'alerte' | 'banniere').
var Affichage = (function () {
  var SESSION = 12 * 3600000;
  return {
    init: function (mot) {
      var cle = 'saphir-affichage-' + mot, etat = {};
      try { etat = JSON.parse(localStorage.getItem(cle)) || {}; } catch (e) { /* stockage indisponible */ }
      var montrer = function () { document.documentElement.style.visibility = etat.cache && Date.now() - etat.ts < SESSION ? 'hidden' : ''; };
      var re = new RegExp('^!' + mot + '\\s+(on|off)\\s*$', 'i');
      function message(msg) {
        var c = re.exec(msg.texte || '');
        if (!c || (!msg.mod && !msg.streamer && msg.login !== 'elwecelebrindal') || msg.ts <= (etat.ts || 0) || Date.now() - msg.ts >= SESSION) return;
        etat = { cache: c[1].toLowerCase() === 'off', ts: msg.ts };
        try { localStorage.setItem(cle, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ }
        montrer();
      }
      montrer();
      var chaine = new URLSearchParams(location.search).get('chaine') || 'saphirschwarz';
      ecouterChatTwitch.historique(chaine, message);
      ecouterChatTwitch(chaine, message);
    }
  };
})();
