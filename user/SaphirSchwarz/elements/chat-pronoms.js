// Pronoms choisis par les gens du chat : "!pronom il|elle|iel" (chacun le sien, personne pour quelqu'un d'autre),
// "!pronom off" l'efface. Affiche en petit symbole (♂ ♀ ⚧) a cote du pseudo dans le chat et utilise pour le titre de presidence.
// Garde dans le localStorage de la source, sans expiration (jusqu'a "off").
var ChatPronoms = (function () {
  var CLE = 'saphir-pronoms', tous = {};
  try { tous = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { /* stockage indisponible */ }
  var SYMBOLES = { il: '♂', elle: '♀', iel: '⚧' };
  var COULEURS = { il: '#6fb4ff', elle: '#ff8fc7', iel: '#c39bff' };          // bleu, rose, violet
  return {
    couleur: function (login) { return COULEURS[this.de(login)] || ''; },
    symbole: function (login) { return SYMBOLES[this.de(login)] || ''; },
    de: function (login) { var p = tous[String(login).toLowerCase()]; return (p && p.pronom) || ''; },
    // true si le message a change le pronom de son auteur.
    depuisMessage: function (msg) {
      var c = /^!pronoms?\s+(il|elle|iel|off)\s*$/i.exec(msg.texte || ''), ts = msg.ts || Date.now();
      if (!c || ts <= ((tous[msg.login] || {}).ts || 0)) return false;   // historique rejoue : deja pris en compte
      var pronom = c[1].toLowerCase();
      tous[msg.login] = { pronom: pronom === 'off' ? '' : pronom, ts: ts };
      try { localStorage.setItem(CLE, JSON.stringify(tous)); } catch (e) { /* stockage indisponible */ }
      return true;
    }
  };
})();
