// Marques a cote du pseudo dans le chat, gardees sans expiration dans le localStorage d'OBS (jamais publiees : donnees personnelles).
//   !anniv 24/06 (ou 24/06/1995 pour afficher l'age) : chacun le sien ; !anniv off l'efface. 🎂 le jour J.
//   !irl @pseudo / !irl @pseudo off : connaissance IRL 🤝 (modos, streamer, SaphirSchwarz et ElweCelebrindal).
var ChatMarques = (function () {
  var CLE_ANNIV = 'saphir-anniv', CLE_IRL = 'saphir-irl', ELECTEURS = ['saphirschwarz', 'elwecelebrindal'];
  // Relu a chaque fois : plusieurs sources OBS partagent le stockage.
  function lire(cle) { try { return JSON.parse(localStorage.getItem(cle)) || {}; } catch (e) { return {}; } }
  // false si deja pris en compte (historique rejoue).
  function noter(cle, login, valeur, ts) {
    var tous = lire(cle);
    if (ts <= ((tous[login] || {}).ts || 0)) return false;
    tous[login] = { v: valeur, ts: ts };
    try { localStorage.setItem(cle, JSON.stringify(tous)); } catch (e) { /* stockage indisponible */ }
    return true;
  }
  function jjmm(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  // "24/06" ou "24/06/1995" -> "24/06" ou "24/06/1995" ; '' si la date n'existe pas ou si l'annee est impossible.
  function date(texte) {
    var m = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(texte);
    if (!m) return '';
    var d = new Date(+(m[3] || 2000), m[2] - 1, +m[1]);                    // sans annee : 2000 (bissextile, accepte 29/02)
    if (d.getDate() !== +m[1] || d.getMonth() !== m[2] - 1) return '';
    if (m[3] && (+m[3] < 1900 || +m[3] >= new Date().getFullYear())) return '';
    return jjmm(d) + (m[3] ? '/' + m[3] : '');
  }
  function valeur(login) { return (lire(CLE_ANNIV)[String(login).toLowerCase()] || {}).v || ''; }
  return {
    // Age fete le jour J, 0 si l'annee n'a pas ete donnee.
    age: function (login, ts) { var an = +valeur(login).slice(6); return an ? new Date(ts || Date.now()).getFullYear() - an : 0; },
    // Texte a cote du pseudo : "🎂 31", "🎂", ou '' hors du jour J.
    gateau: function (login, ts) { var age = this.age(login, ts); return this.anniv(login, ts) ? '🎂' + (age ? ' ' + age : '') : ''; },
    // Vrai le jour de l'anniversaire (ne le 29/02 : fete le 28 les annees non bissextiles).
    anniv: function (login, ts) {
      var a = valeur(login).slice(0, 5), d = new Date(ts || Date.now());
      if (!a) return false;
      return a === jjmm(d) || (a === '29/02' && jjmm(d) === '28/02' && new Date(d.getFullYear(), 1, 29).getMonth() !== 1);
    },
    irl: function (login) { return !!(lire(CLE_IRL)[String(login).toLowerCase()] || {}).v; },
    // Si le message est une commande qui change quelque chose : { login vise, texte de confirmation }, sinon null.
    depuisMessage: function (msg) {
      var texte = String(msg.texte || '').trim(), ts = msg.ts || Date.now();
      if ((msg.tags || {})['reply-parent-msg-id']) texte = texte.replace(/^@\S+\s+/, '');
      var a = /^!anniv\s+(\S+)$/i.exec(texte);
      if (a) {
        var off = /^off$/i.test(a[1]), jour = off ? '' : date(a[1]);
        if ((!off && !jour) || !noter(CLE_ANNIV, msg.login, jour, ts)) return null;
        return { login: msg.login, texte: off ? 'a retiré son anniversaire' : 'a enregistré son anniversaire 🎂 (' + jour.slice(0, 5) + ')' };
      }
      var i = /^!irl\s+@?(\w{1,25})(?:\s+(off|remove))?$/i.exec(texte);
      if (!i || (!msg.mod && !msg.streamer && ELECTEURS.indexOf(msg.login) < 0)) return null;
      var cible = i[1].toLowerCase();
      if (!noter(CLE_IRL, cible, !i[2], ts)) return null;
      return { login: cible, texte: (i[2] ? 'retire ' : 'ajoute ') + i[1] + (i[2] ? ' des' : ' aux') + ' connaissances IRL 🤝' };
    }
  };
})();
