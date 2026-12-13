// =====================================================================================
// REGLES DES COMMANDES !ciel / !modo : un seul code, utilise par la carte du ciel (ciel.html, en direct dans le navigateur)
// ET par le workflow GitHub (.github/scripts/ciel-update.js, qui enregistre le resultat). Les deux appliquent les memes
// messages dans le meme ordre, donc arrivent au meme resultat.
//
//   !ciel                         la personne s'ajoute a la carte
//   !pronom il|elle|iel           pareil (voir chat-pronoms.js)
//   !ciel <pseudo> add|remove     ajoute / retire quelqu'un (droits.ciel)
//   !ciel <pseudo> <pseudo> ... add|remove   plusieurs d'un coup (jusqu'a 20, avec ou sans @, doublons et pseudos invalides ignores)
//   !ciel  (en reponse a un message)       ajoute l'auteur du message
//   Couleur d'une personne ajoutee par quelqu'un d'autre : d'abord celle de son dernier message dans le chat recent (le
//   demandeur la fournit dans c.couleurCible), sinon, en secours, le service public api.ivr.fi (couleurIvr, non officiel).
//   !ciel remove  (en reponse)             le retire
//   !modo <pseudo> add [role]     donne un role (defaut "modo") (droits.modo : streamer seulement par defaut)
//   !modo <pseudo> remove         retire le role
//
// etat = { ciel: { viewers: [ { login, nom } ] }, modo: { droits: { ciel: [roles], modo: [roles] }, roles: { pseudo: role } } }
// Le streamer peut toujours tout faire. Un role ne donne des droits que s'il figure dans `droits`.
// Message = { login (minuscules, donne par Twitch : non usurpable), nom (pseudo affiche), couleur (#rrggbb, facultative), texte, ts,
//   et pour une reponse : reponse (login du message repondu), nomReponse (son pseudo affiche), couleurReponse (sa couleur si connue) }.
// =====================================================================================
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique(); else racine.CielRegles = fabrique();
})(this, function () {
  var LOGIN = /^[a-z0-9_]{1,25}$/, ROLE = /^[a-z0-9_-]{1,20}$/, MAX_VIEWERS = 2000000;
  var norm = function (t) { return String(t || '').trim().replace(/^@/, '').toLowerCase(); };

  // Completer / reparer des donnees lues (fichiers absents, vides ou abimes).
  function normaliser(ciel, modo) {
    ciel = ciel && typeof ciel === 'object' ? ciel : {}; if (!Array.isArray(ciel.viewers)) ciel.viewers = [];
    if (!ciel.dernier || typeof ciel.dernier !== 'object') ciel.dernier = {};   // dernier follow/sub/gift connu (pour les bannieres)
    modo = modo && typeof modo === 'object' ? modo : {};
    modo.droits = Object.assign({ ciel: ['modo'], modo: [] }, modo.droits || {});
    modo.roles = modo.roles && typeof modo.roles === 'object' ? modo.roles : {};
    return { ciel: ciel, modo: modo };
  }

  var MAX_CIBLES = 20;
  // Texte d'un message -> liste de commandes (une par pseudo vise). Liste vide : pas une commande, ou mal formee.
  function commandes(msg) {
    var texte = String(msg.texte || '').trim();
    if (msg.reponse) texte = texte.replace(/^@\S+\s+/, '');                  // Twitch prefixe une reponse par "@pseudo "
    var mots = texte.split(/\s+/), mot = mots[0].toLowerCase(), args = mots.slice(1);
    var pronom = /^!pronoms?$/.test(mot) && args.length === 1 && /^(il|elle|iel)$/i.test(args[0]);   // choisir son pronom ajoute aussi au ciel
    if (mot !== '!ciel' && mot !== '!modo' && !pronom) return [];
    if (pronom) { mot = '!ciel'; args = []; msg = Object.assign({}, msg, { reponse: '' }); }      // toujours son auteur, meme en reponse
    var c = { commande: mot.slice(1), par: norm(msg.login), nom: msg.nom || msg.login, couleur: /^#[0-9a-f]{6}$/i.test(msg.couleur || '') ? msg.couleur : '', cible: '', action: '', role: '', nomCible: '' };
    var parent = norm(msg.reponse);
    if (c.commande === 'ciel' && parent && LOGIN.test(parent) && (!args.length || (args.length === 1 && /^(add|remove)$/i.test(args[0])))) {
      c.cible = parent; c.nomCible = msg.nomReponse || msg.reponse; c.action = norm(args[0]) || 'add';   // en reponse : on vise l'auteur du message
      c.couleurCible = /^#[0-9a-f]{6}$/i.test(msg.couleurReponse || '') ? msg.couleurReponse : '';
      return [c];
    }
    if (!args.length) return c.commande === 'ciel' ? [c] : [];                 // !modo demande une cible et une action
    if (c.commande === 'modo') {                                                // !modo <pseudo> add [role] | remove : un seul pseudo
      c.cible = norm(args[0]); c.nomCible = args[0].replace(/^@/, ''); c.action = norm(args[1]);
      if (c.action !== 'add' && c.action !== 'remove') return [];
      if (c.action === 'add' && args[2]) c.role = norm(args[2]);
      if (args.length > (c.role ? 3 : 2)) return [];
      return LOGIN.test(c.cible) ? [c] : [];
    }
    // !ciel <pseudo> [<pseudo> ...] add|remove : le dernier mot est l'action, tous les autres sont des pseudos
    var action = norm(args[args.length - 1]);
    if (args.length < 2 || (action !== 'add' && action !== 'remove')) return [];
    var vus = {}, out = [];
    args.slice(0, -1).slice(0, MAX_CIBLES).forEach(function (a) {
      var nomC = a.replace(/^@/, '').replace(/[,;]+$/, ''), login = norm(nomC);
      if (!LOGIN.test(login) || vus[login]) return;
      vus[login] = 1; out.push(Object.assign({}, c, { cible: login, nomCible: nomC, action: action }));
    });
    return out;
  }
  function commande(msg) { return commandes(msg)[0] || null; }               // la premiere (sert a savoir si le message est une commande)

  // Applique une commande sur l'etat (modifie `etat`). Renvoie un court compte rendu, ou '' si rien n'a change.
  function appliquer(etat, streamer, c) {
    var ciel = etat.ciel, modo = etat.modo;
    if (!LOGIN.test(c.par)) return '';
    var peut = function (cmd) { return c.par === streamer || (modo.droits[cmd] || []).indexOf(modo.roles[c.par]) >= 0; };
    if (c.commande === 'ciel') {
      var login = c.cible || c.par;                                           // sans cible : la personne s'ajoute elle-meme
      if (c.cible && !peut('ciel')) return '';
      var i = ciel.viewers.findIndex(function (v) { return v.login === login; });
      if (!c.cible || c.action === 'add') {
        // Deja dans le ciel : seule sa propre commande peut mettre a jour la couleur de son pseudo.
        if (i >= 0) { if (!c.cible && c.couleur && ciel.viewers[i].couleur !== c.couleur) { ciel.viewers[i].couleur = c.couleur; return 'couleur ' + login; } return ''; }
        if (ciel.viewers.length >= MAX_VIEWERS) return '';
        var nom = String(c.cible ? c.nomCible : c.nom).replace(/[^\w]/g, '').slice(0, 25);
        var v = { login: login, nom: nom.toLowerCase() === login ? nom : login };
        var col = c.cible ? c.couleurCible : c.couleur;                            // couleur du pseudo : la sienne, ou (en reponse) celle retrouvee dans le chat
        if (col) v.couleur = col;
        ciel.viewers.push(v);   // le pseudo affiche ne peut differer du login que par la casse
        return 'ajoute ' + login;
      }
      if (i >= 0) { ciel.viewers.splice(i, 1); return 'retire ' + login; }
    } else if (c.commande === 'modo') {
      if (!peut('modo') || c.cible === streamer) return '';
      if (c.action === 'add') {
        var r = c.role || 'modo';
        if (ROLE.test(r) && modo.roles[c.cible] !== r) { modo.roles[c.cible] = r; return c.cible + ' = ' + r; }
      } else if (c.cible in modo.roles) { delete modo.roles[c.cible]; return 'retire ' + c.cible; }
    }
    return '';
  }

  // Couleur de pseudo d'un compte Twitch, via le service public api.ivr.fi (sans compte ni cle, non officiel : s'il est
  // indisponible, ou si la personne n'a pas choisi de couleur, on renvoie ''). Seul le pseudo (public) est envoye.
  function couleurIvr(login) {
    if (typeof fetch !== 'function' || !LOGIN.test(login)) return Promise.resolve('');
    var opts = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(5000) } : {};
    return fetch('https://api.ivr.fi/v2/twitch/user?login=' + encodeURIComponent(login), opts)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { var u = Array.isArray(j) ? j[0] : j, c = u && u.chatColor; return /^#[0-9a-f]{6}$/i.test(c || '') ? c : ''; })
      .catch(function () { return ''; });
  }
  // Une personne vient d'etre ajoutee par un autre (c.cible) sans couleur connue : va la chercher et l'enregistre.
  // Renvoie une promesse de true si la couleur a ete ajoutee.
  function completerCouleur(etat, c) {
    var v = c.cible && etat.ciel.viewers.find(function (x) { return x.login === c.cible; });
    if (!v || v.couleur) return Promise.resolve(false);
    return couleurIvr(c.cible).then(function (col) { if (!col || v.couleur) return false; v.couleur = col; return true; });
  }

  return { commande: commande, commandes: commandes, appliquer: appliquer, normaliser: normaliser, norm: norm, couleurIvr: couleurIvr, completerCouleur: completerCouleur };
});
