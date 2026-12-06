// Minuteur du chat : une pastille a cheval sur le bord haut du cadre du chat, avec l'intitule et le temps restant.
// Se lance quand un bot annonce une recompense de points de chaine avec une duree (voir alerteRecompenseDepuisBot
// dans alert-box.js, necessite ce fichier). La fin est calculee depuis l'heure d'envoi du message : un rechargement
// de la source (historique du chat rejoue) reprend donc au bon temps restant. Un nouveau minuteur remplace l'ancien.
var ChatMinuteur = (function () {
  var el = null, fin = 0, timer = null;
  function fmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); s %= 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function arreter() { clearInterval(timer); timer = null; if (el) el.remove(); el = null; }
  function tick() {
    var reste = fin - Date.now();
    if (reste <= -4000) return arreter();                      // 4 s de "00:00" clignotant, puis la pastille disparait
    el.classList.toggle('fini', reste <= 0);
    el.querySelector('.t').textContent = fmt(reste);
  }
  function lancer(intitule, finMs, conteneur, auteur) {
    arreter();
    el = document.createElement('div');
    el.id = 'chat-minuteur';
    el.innerHTML = '<span class="i"></span><span class="t"></span><span class="n"></span>';
    el.querySelector('.i').textContent = intitule || 'Minuteur';
    el.querySelector('.n').textContent = auteur ? 'par ' + auteur : '';
    (conteneur || document.body).appendChild(el);
    fin = finMs; tick(); timer = setInterval(tick, 250);
    // Chiffres de Cinzel non tabulaires (un 1 est bien plus etroit) : largeur fixe pour que la pastille ne bouge pas (3 chiffres au-dela de 99 min).
    if (finMs - Date.now() >= 5999000) el.querySelector('.t').style.minWidth = '78px';
  }
  return {
    lancer: lancer,
    depuisMessage: function (msg, conteneur) {
      // !timer <temps><s|m> [intitule] (ex. !timer 90s, !timer 5m Pause cafe) : reserve aux modos et au streamer, 3 h maximum.
      // Le texte apres la duree devient l'intitule ; unites : s / sec..., m / min...
      var c = /^!timer\s+(\d+(?:[.,]\d+)?)\s*(s|sec\w*|m|min\w*)\b\s*(.*)$/i.exec(msg.texte || '');
      if (c) {
        if (!msg.mod && !msg.streamer) return;
        var ms = Math.min(parseFloat(c[1].replace(',', '.')) * (c[2].toLowerCase().charAt(0) === 'm' ? 60000 : 1000), 10800000), f2 = (msg.ts || Date.now()) + ms;
        if (ms >= 1000 && f2 > Date.now()) lancer(c[3].trim().slice(0, 40) || 'Minuteur', f2, conteneur, msg.nom || msg.login);
        return;
      }
      var a =typeof alerteRecompenseDepuisBot === 'function' && alerteRecompenseDepuisBot(msg);
      if (!a || !a.duree) return;
      var f = (msg.ts || Date.now()) + a.duree;
      if (f > Date.now()) lancer(a.reward, f, conteneur, a.user);
    }
  };
})();
