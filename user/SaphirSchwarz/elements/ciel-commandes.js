// =====================================================================================
// COMMANDES DE CHAT !ciel ET !modo : l'overlay (OBS) les detecte et declenche le workflow GitHub
// .github/workflows/ciel.yml, qui met a jour les fichiers de la branche `ciel-data` (ciel.json, modo.json).
// Charger apres twitch-chat.js :  CielCommandes.init();
//   !ciel                         : la personne s'ajoute a la carte du ciel (rien si elle y est deja)
//   !ciel <pseudo> add|remove     : ajoute / retire quelqu'un (roles autorises dans modo.json > droits.ciel)
//   !modo <pseudo> add [role]     : donne un role (defaut "modo"), streamer seulement par defaut (droits.modo)
//   !modo <pseudo> remove         : retire le role
// Cote overlay on ne fait qu'un pre-tri pour ne pas lancer de workflow pour rien ; les droits sont reverifies par le workflow.
//
// JETON : un jeton GitHub "fine-grained" limite a CE depot, avec la seule permission "Actions : lecture et ecriture"
// (il peut lancer le workflow, pas modifier le code). Donne-le UNE FOIS a l'overlay en ajoutant ?gh=<jeton> a l'URL d'une
// source navigateur OBS : il est range dans le localStorage d'OBS (jamais dans le depot), partage par toutes les sources ;
// tu peux ensuite retirer ?gh= de l'URL.
// =====================================================================================
var CielCommandes = (function () {
  var DEPOT = 'lchouville/StreamOverlay', WORKFLOW = 'ciel.yml', REF = 'main';
  var RAW = 'https://raw.githubusercontent.com/' + DEPOT + '/ciel-data/';
  var CLE_JETON = 'saphir-gh', CLE_ENVOIS = 'saphir-ciel-envois', ANTI_REPETITION = 10 * 60 * 1000;
  var memo = {};

  function jeton() {
    try {
      var q = new URLSearchParams(location.search).get('gh');
      if (q) localStorage.setItem(CLE_JETON, q);
      return localStorage.getItem(CLE_JETON) || '';
    } catch (e) { return ''; }
  }

  // Fichier de la branche de donnees, garde 1 minute en memoire.
  function donnees(fichier) {
    var m = memo[fichier];
    if (m && Date.now() - m.t < 60000) return m.p;
    var p = fetch(RAW + fichier + '?t=' + Math.floor(Date.now() / 30000), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    memo[fichier] = { t: Date.now(), p: p };
    return p;
  }

  // Meme commande deja envoyee il y a peu (par cette page ou une autre source OBS) : on n'envoie pas deux fois.
  function dejaEnvoye(cle) {
    try {
      var e = JSON.parse(localStorage.getItem(CLE_ENVOIS) || '{}'), now = Date.now();
      Object.keys(e).forEach(function (k) { if (now - e[k] > ANTI_REPETITION) delete e[k]; });
      var vu = !!e[cle]; if (!vu) e[cle] = now;
      localStorage.setItem(CLE_ENVOIS, JSON.stringify(e));
      return vu;
    } catch (err) { return false; }
  }

  function envoyer(inputs, t) {
    return fetch('https://api.github.com/repos/' + DEPOT + '/actions/workflows/' + WORKFLOW + '/dispatches', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + t, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: REF, inputs: inputs })
    }).then(function (r) { if (!r.ok) console.warn('[ciel] envoi refuse (' + r.status + ')'); })
      .catch(function (e) { console.warn('[ciel] envoi impossible', e); });
  }

  function traiter(msg, t) {
    var cmd = msg.mot.slice(1), args = msg.texte.split(/\s+/).slice(1);
    var inputs = { commande: cmd, par: msg.login, nom: msg.nom, cible: '', action: '', role: '' };
    if (args.length) {
      var cible = args[0].replace(/^@/, '').toLowerCase(), action = (args[1] || '').toLowerCase();
      if (!/^[a-z0-9_]{1,25}$/.test(cible) || (action !== 'add' && action !== 'remove')) return;
      var role = (cmd === 'modo' && action === 'add' && args[2]) ? args[2].toLowerCase() : '';
      if (args.length > (role ? 3 : 2)) return;
      inputs.cible = cible; inputs.action = action; inputs.role = role; inputs.nom = args[0].replace(/^@/, '');
    } else if (cmd === 'modo') return;                                        // !modo demande une cible et une action

    // Pre-tri (le workflow reverifie tout) : droits, puis "deja dans le ciel".
    var verif = donnees('modo.json').then(function (m) {
      if (!inputs.cible) return donnees('ciel.json').then(function (c) {
        return !(c.viewers || []).some(function (v) { return v.login === msg.login; });
      });
      if (msg.streamer) return true;
      var droits = (m.droits || { ciel: ['modo'], modo: [] })[cmd] || [];
      return droits.indexOf((m.roles || {})[msg.login]) >= 0;
    });
    verif.then(function (ok) {
      if (!ok || dejaEnvoye([cmd, msg.login, inputs.cible, inputs.action, inputs.role].join('|'))) return;
      envoyer(inputs, t);
    });
  }

  function init(options) {
    var q = new URLSearchParams(location.search), chaine = (options && options.chaine) || q.get('chaine') || 'saphirschwarz';
    var t = jeton();
    if (!t) { console.warn('[ciel] pas de jeton GitHub (?gh=...) : !ciel et !modo ne seront pas pris en compte.'); return; }
    if (typeof ecouterChatTwitch !== 'function') return;
    ecouterChatTwitch(chaine, function (msg) {                                // messages en direct seulement (pas l'historique)
      if (msg.mot === '!ciel' || msg.mot === '!modo') traiter(msg, t);
    });
  }

  return { init: init };
})();
