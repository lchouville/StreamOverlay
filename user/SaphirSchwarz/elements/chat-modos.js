// Commandes des modos (et du streamer, de SaphirSchwarz et d'ElweCelebrindal), affichees en bas du cadre du chat :
//   !modere / !modere off      : s'ajoute / se retire de "En modération"
//   !annonce <texte>           : affiche l'annonce 60 s
//   !annonce 30s|5m <texte>    : duree choisie ; !annonce -1 <texte> : jusqu'a la fin du live
//   !annonce off               : la retire ; une nouvelle annonce remplace la precedente
// Modos et annonce sont gardes dans le localStorage (12 h) et survivent a un rechargement de la source.
var ChatModos = (function () {
  var CLE = 'saphir-modos', CLE_ANNONCE = 'saphir-annonce', SESSION = 12 * 3600000, DUREE = 60000;
  var ELECTEURS = ['saphirschwarz', 'elwecelebrindal'];
  var modos = lire(CLE), annonce = lire(CLE_ANNONCE), zone = null, minuteur = null;

  function lire(cle) { try { return JSON.parse(localStorage.getItem(cle)) || {}; } catch (e) { return {}; } }
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }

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

  var CACHE = { opacity: 0, transform: 'translateY(14px) scale(0.96)' }, VU = { opacity: 1, transform: 'none' };
  function entrer(e) { e.animate([CACHE, VU], { duration: 400, easing: 'ease-out' }); }
  // Affiche (avec entree si il etait cache) ou retire un bandeau (avec sortie).
  function montrer(e, visible, cadre) {
    if (e.sortie) { e.sortie.cancel(); e.sortie = null; }
    if (visible) {
      var etaitCache = e.hidden;
      e.hidden = false;
      if (etaitCache) entrer(e);
    } else if (!e.hidden) {
      e.sortie = e.animate([VU, CACHE], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      e.sortie.onfinish = function () { e.hidden = true; e.sortie.cancel(); e.sortie = null; pousser(cadre); };
    }
    pousser(cadre);
  }

  function afficherModos(cadre, nouveau) {
    var logins = Object.keys(modos).filter(function (k) { return Date.now() - modos[k].ts < SESSION; });
    var e = bloc('chat-modos', cadre);
    e.textContent = 'En modération';
    var noms = document.createElement('div'); noms.className = 'noms';
    var piste = document.createElement('div'); piste.className = 'piste';
    var arrive = null;
    logins.forEach(function (k) {
      var n = document.createElement('span'); n.textContent = modos[k].nom;
      n.style.color = Constellations.clair(modos[k].couleur);  // couleur de la constellation ; vide = couleur du bandeau
      piste.appendChild(n);
      if (k === nouveau) arrive = n;
    });
    noms.appendChild(piste);
    e.appendChild(noms);
    var dejaLa = !e.hidden;
    montrer(e, logins.length > 0, cadre);
    if (arrive && dejaLa) entrer(arrive);                      // bandeau deja affiche : seul le nouveau pseudo apparait
    if (piste.offsetWidth > noms.clientWidth) glisser(piste);  // ne tient pas sur une ligne : defile comme un bandeau d'info
  }

  // Defilement continu : les pseudos sont doubles pour que la boucle soit sans trou.
  function glisser(piste) {
    var tour = piste.offsetWidth + 24;                          // 24 px : l'espace entre la fin et la reprise (gap CSS)
    Array.from(piste.children).forEach(function (n) { piste.appendChild(n.cloneNode(true)); });
    piste.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-' + tour + 'px)' }], { duration: tour * 25, iterations: Infinity });   // 40 px/s
  }

  // Affiche l'annonce en cours (ou la retire si elle est vide ou terminee).
  function afficherAnnonce(cadre, nouvelle) {
    var reste = (annonce.fin || 0) - Date.now(), texte = reste > 0 ? annonce.texte : '';
    var e = bloc('chat-annonce', cadre), dejaLa = !e.hidden;
    clearTimeout(minuteur);
    if (texte) e.querySelector('.t').textContent = texte;       // garde l'ancien texte pendant la sortie
    montrer(e, !!texte, cadre);
    if (texte && nouvelle && dejaLa) entrer(e);                 // remplace une annonce affichee : rejoue l'entree
    if (texte) minuteur = setTimeout(function () { afficherAnnonce(cadre); }, reste);
  }

  function commandeAnnonce(suite, ts, cadre) {
    if (!suite || ts <= (annonce.ts || 0)) return;              // historique rejoue : deja prise en compte
    var d = /^(-1|\d+(?:[.,]\d+)?(?:s|sec|m|min))\s+(.+)$/i.exec(suite), duree = DUREE, texte = suite;
    if (d) {
      texte = d[2];
      duree = d[1] === '-1' ? SESSION : parseFloat(d[1].replace(',', '.')) * (/m/i.test(d[1]) ? 60000 : 1000);
    }
    var off = /^(off|stop)$/i.test(suite);
    annonce = { texte: off ? '' : texte.slice(0, 150), ts: ts, fin: off ? 0 : ts + Math.min(duree, SESSION) };
    ecrire(CLE_ANNONCE, annonce);
    afficherAnnonce(cadre, true);
  }

  return {
    depuisMessage: function (msg, cadre) {
      if (!msg.mod && !msg.streamer && ELECTEURS.indexOf(msg.login) < 0) return;
      var ts = msg.ts || Date.now(), c = /^!(mod[eè]re|annonce)(?:\s+(.*))?$/i.exec(msg.texte || '');
      if (!c || Date.now() - ts >= SESSION) return;
      var suite = (c[2] || '').trim(), off = /^(off|stop)$/i.test(suite);
      if (c[1].toLowerCase() === 'annonce') return commandeAnnonce(suite, ts, cadre);
      if (suite && !off) return;
      if (off) delete modos[msg.login]; else modos[msg.login] = { nom: msg.nom || msg.login, couleur: (msg.tags || {}).color, ts: ts };
      ecrire(CLE, modos);
      afficherModos(cadre, msg.login);
    },
    // A l'ouverture de la page : reaffiche les modos et l'annonce en cours.
    reprendre: function (cadre) {
      if (Object.keys(modos).length) afficherModos(cadre);
      if (annonce.texte) afficherAnnonce(cadre);
    }
  };
})();
