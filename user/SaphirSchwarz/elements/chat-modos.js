// Commandes des modos (et du streamer), affichees en bas du cadre du chat :
//   !modere / !modere off      : s'ajoute / se retire de "En modération" (garde 12 h, survit a un rechargement)
//   !annonce <texte> / !annonce off : affiche l'annonce 60 s (une nouvelle remplace la precedente)
var ChatModos = (function () {
  var CLE = 'saphir-modos', SESSION = 12 * 3600000, DUREE = 60000, modos = {}, zone = null, minuteur = null;
  try { modos = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { /* stockage indisponible */ }

  function bloc(id, cadre) {
    if (!zone) {
      zone = document.createElement('div'); zone.id = 'chat-bas';
      zone.innerHTML = '<div id="chat-annonce" hidden><span class="i">Annonce</span><span class="t"></span></div><div id="chat-modos" hidden></div>';
      cadre.appendChild(zone);
    }
    return zone.querySelector('#' + id);
  }
  // Les messages du chat remontent pour ne pas passer sous les bandeaux.
  function pousser(cadre) { var c = cadre.querySelector('#chat-inner'); if (c) c.style.paddingBottom = (zone.offsetHeight + 26) + 'px'; }

  function afficherModos(cadre) {
    var noms = Object.keys(modos).filter(function (k) { return Date.now() - modos[k].ts < SESSION; }).map(function (k) { return modos[k].nom; });
    var e = bloc('chat-modos', cadre);
    e.textContent = 'En modération : ' + noms.join(', ');
    e.hidden = !noms.length;
    pousser(cadre);
  }
  function annoncer(texte, reste, cadre) {
    var e = bloc('chat-annonce', cadre);
    clearTimeout(minuteur);
    e.querySelector('.t').textContent = texte;
    e.hidden = !texte;
    pousser(cadre);
    if (texte) minuteur = setTimeout(function () { annoncer('', 0, cadre); }, reste);
  }

  return {
    depuisMessage: function (msg, cadre) {
      if (!msg.mod && !msg.streamer) return;
      var ts = msg.ts || Date.now(), c = /^!(mod[eè]re|annonce)(?:\s+(.*))?$/i.exec(msg.texte || '');
      if (!c) return;
      var suite = (c[2] || '').trim(), off = /^(off|stop)$/i.test(suite);
      if (c[1].toLowerCase() === 'annonce') {
        var reste = ts + DUREE - Date.now();
        if (suite && reste > 0) annoncer(off ? '' : suite.slice(0, 150), reste, cadre);
        return;
      }
      if (Date.now() - ts >= SESSION || (suite && !off)) return;
      if (off) delete modos[msg.login]; else modos[msg.login] = { nom: msg.nom || msg.login, ts: ts };
      try { localStorage.setItem(CLE, JSON.stringify(modos)); } catch (e) { /* stockage indisponible */ }
      afficherModos(cadre);
    },
    // A l'ouverture de la page : reaffiche les modos deja inscrits pendant ce live.
    reprendre: function (cadre) { if (Object.keys(modos).length) afficherModos(cadre); }
  };
})();
