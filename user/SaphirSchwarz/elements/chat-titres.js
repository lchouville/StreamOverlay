// Titres elus du chat, dans une petite boite sous la zone de jeu (scenes game et blabla) :
//   !president <pseudo> / !presidente <pseudo> (ou en reponse a un message) ; !president off
//   !ministre <pseudo> [pseudo...]      ajoute un ou plusieurs ministres (ou en reponse a un message)
//   !ministre <pseudo> remove           en retire un ; !ministre off : retire tous les ministres
// SaphirSchwarz et ElweCelebrindal seulement. Gardes 12 h dans le localStorage (partage entre les scenes).
// Au-dela de PAR_PAGE ministres, les noms tournent. Charger apres twitch-chat.js et constellations.js.
var ChatTitres = (function () {
  var SESSION = 12 * 3600000, ELECTEURS = ['saphirschwarz', 'elwecelebrindal'], PAR_PAGE = 3, ROTATION = 6000, MAX_MINISTRES = 30;
  var couleurs = {}, boite = null, page = 0, minuteur = null;
  function lire(role) { try { return JSON.parse(localStorage.getItem('saphir-' + role)) || {}; } catch (e) { return {}; } }
  var president = lire('president'), ministres = lire('ministre');
  if (!ministres.noms) ministres = { noms: ministres.nom ? [{ nom: ministres.nom, couleur: ministres.couleur }] : [], ts: ministres.ts };   // ancien format : un seul

  function frais(titre) { return Date.now() - titre.ts < SESSION; }
  function entrer(e) { e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' }); }
  function ligne(libelle, gens) {
    var span = document.createElement('span'); span.textContent = libelle;
    gens.forEach(function (g) {
      var b = document.createElement('b'); b.textContent = g.nom; b.style.color = Constellations.clair(g.couleur);
      span.appendChild(b);
    });
    boite.appendChild(span);
    return span;
  }

  function afficher(nouveau) {
    var aPresident = !!president.nom && frais(president), liste = frais(ministres) ? ministres.noms : [];
    var pages = Math.ceil(liste.length / PAR_PAGE);
    page = pages ? page % pages : 0;
    boite.textContent = '';
    var titre = document.createElement('small'); titre.textContent = 'Gouvernement du chat'; boite.appendChild(titre);
    if (aPresident) {
      var p = ligne('👑 ' + (president.elle ? 'Présidente' : 'Président') + ' du chat ', [president]);
      if (nouveau === 'president') entrer(p);
    }
    if (liste.length) {
      var m = ligne('🎖️ ' + (liste.length > 1 ? 'Ministres' : 'Ministre') + ' du chat ', liste.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE));
      if (nouveau === 'ministre') entrer(m);
    }
    boite.hidden = !aPresident && !liste.length;
    if (pages > 1 && !minuteur) minuteur = setInterval(function () { page++; afficher('ministre'); }, ROTATION);
    else if (pages <= 1 && minuteur) { clearInterval(minuteur); minuteur = null; }
  }

  function message(msg) {
    var tags = msg.tags || {}, ts = msg.ts || Date.now();
    if (tags.color) couleurs[msg.login] = tags.color;
    var parent = tags['reply-parent-display-name'], texte = msg.texte || '';
    if (parent) texte = texte.replace(/^@\S+\s+/, '');              // Twitch prefixe une reponse par "@pseudo "
    var c = /^!(pr[eé]sident(e?)|ministre)(?:\s+(.+))?$/i.exec(texte.trim());
    if (!c || ELECTEURS.indexOf(msg.login) < 0 || Date.now() - ts >= SESSION) return;
    var role = c[1].toLowerCase() === 'ministre' ? 'ministre' : 'president';
    var mots = (c[3] || '').split(/[\s,]+/).filter(Boolean);
    var off = /^(off|stop)$/i.test(mots[0]), retrait = mots.some(function (m) { return /^remove$/i.test(m); });
    var cibles = mots.filter(function (m) { return !/^(add|remove|off|stop)$/i.test(m); }).map(function (m) { return m.replace(/^@/, ''); });
    if (!cibles.length && parent && !off) cibles = [parent];
    cibles = cibles.filter(function (n) { return /^\w{1,25}$/.test(n); });
    var actuel = role === 'ministre' ? ministres : president;
    if (ts <= (actuel.ts || 0) || (!off && !cibles.length)) return;   // historique rejoue : deja pris en compte
    var gens = cibles.map(function (n) { return { nom: n, couleur: couleurs[n.toLowerCase()] }; });
    if (role === 'president') {
      president = { nom: off || retrait ? '' : gens[0].nom, elle: !!c[2], couleur: off ? '' : gens[0] && gens[0].couleur, ts: ts };
    } else {
      var vises = cibles.map(function (n) { return n.toLowerCase(); });
      var gardes = off || !frais(ministres) ? [] : ministres.noms.filter(function (g) { return vises.indexOf(g.nom.toLowerCase()) < 0; });
      ministres = { noms: (off || retrait ? gardes : gardes.concat(gens)).slice(0, MAX_MINISTRES), ts: ts };
      page = retrait || off ? 0 : Math.max(0, Math.ceil(ministres.noms.length / PAR_PAGE) - 1);   // montre tout de suite les nouveaux
    }
    try { localStorage.setItem('saphir-' + role, JSON.stringify(role === 'ministre' ? ministres : president)); } catch (e) { /* stockage indisponible */ }
    afficher(role);
  }

  return {
    message: message,
    init: function (element) {
      boite = element;
      afficher();
      var chaine = new URLSearchParams(location.search).get('chaine') || 'saphirschwarz';
      ecouterChatTwitch.historique(chaine, message);
      ecouterChatTwitch(chaine, message);
    }
  };
})();
