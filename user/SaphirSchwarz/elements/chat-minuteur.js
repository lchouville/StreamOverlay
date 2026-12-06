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
  function lancer(intitule, finMs, conteneur) {
    arreter();
    el = document.createElement('div');
    el.id = 'chat-minuteur';
    el.innerHTML = '<span class="i"></span><span class="t"></span>';
    el.querySelector('.i').textContent = intitule || 'Minuteur';
    (conteneur || document.body).appendChild(el);
    fin = finMs; tick(); timer = setInterval(tick, 250);
  }
  return {
    lancer: lancer,
    depuisMessage: function (msg, conteneur) {
      var a = typeof alerteRecompenseDepuisBot === 'function' && alerteRecompenseDepuisBot(msg);
      if (!a || !a.duree) return;
      var f = (msg.ts || Date.now()) + a.duree;
      if (f > Date.now()) lancer(a.reward, f, conteneur);
    }
  };
})();
