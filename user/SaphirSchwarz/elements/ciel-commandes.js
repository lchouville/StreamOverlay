// =====================================================================================
// DECLENCHEUR DES COMMANDES !ciel / !modo : l'element chat (OBS) voit passer chaque message en direct ; des qu'il reconnait
// une commande, il lance tout de suite le workflow GitHub .github/workflows/ciel.yml. Le declencheur ne transmet RIEN
// (ni pseudo ni commande) : il dit seulement "va relire le chat". C'est le workflow qui lit l'historique Twitch, verifie
// les droits et enregistre, donc aucun faux signal ne peut se faire passer pour quelqu'un.
// Charger apres twitch-chat.js et ciel-regles.js :  CielCommandes.init();
//
// JETON : un jeton GitHub "fine-grained" limite a CE depot, avec la seule permission "Actions : lecture et ecriture"
// (il peut lancer le workflow, pas modifier le code). Donne-le UNE FOIS a l'overlay en ajoutant ?gh=<jeton> a l'URL d'une
// source navigateur OBS : il est range dans le localStorage d'OBS (jamais dans le depot), partage par toutes les sources ;
// tu peux ensuite retirer ?gh= de l'URL. Sans jeton, rien n'est lance (le workflow planifie rattrape quand meme, a 5 min).
// =====================================================================================
var CielCommandes = (function () {
  var DEPOT = 'lchouville/StreamOverlay', WORKFLOW = 'ciel.yml', REF = 'main';
  var CLE_JETON = 'saphir-gh', CLE_LANCE = 'saphir-ciel-lance', DELAI = 8000, MIN_ENTRE_LANCEMENTS = 15000;

  function jeton() {
    try {
      var q = new URLSearchParams(location.search).get('gh');
      if (q) localStorage.setItem(CLE_JETON, q);
      return localStorage.getItem(CLE_JETON) || '';
    } catch (e) { return ''; }
  }

  // Une seule source OBS lance le workflow meme si plusieurs pages voient la commande (et pas plus d'un lancement / 15 s).
  function lancer(t) {
    try {
      var dernier = parseInt(localStorage.getItem(CLE_LANCE), 10) || 0;
      if (Date.now() - dernier < MIN_ENTRE_LANCEMENTS) return;
      localStorage.setItem(CLE_LANCE, String(Date.now()));
    } catch (e) { /* localStorage indisponible : on lance quand meme */ }
    fetch('https://api.github.com/repos/' + DEPOT + '/actions/workflows/' + WORKFLOW + '/dispatches', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + t, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: REF })
    }).then(function (r) { if (!r.ok) console.warn('[ciel] lancement refuse (' + r.status + ')'); })
      .catch(function (e) { console.warn('[ciel] lancement impossible', e); });
  }

  function init(options) {
    var q = new URLSearchParams(location.search), chaine = (options && options.chaine) || q.get('chaine') || 'saphirschwarz';
    var t = jeton();
    if (!t) { console.warn('[ciel] pas de jeton GitHub (?gh=...) : !ciel et !modo seront traites par le workflow planifie (5 min).'); return; }
    if (typeof ecouterChatTwitch !== 'function' || typeof CielRegles === 'undefined') return;
    var attente = null;
    ecouterChatTwitch(chaine, function (msg) {                                // messages en direct seulement (pas l'historique)
      if (!CielRegles.commande(msg)) return;                                  // pas une commande valide : rien a faire
      clearTimeout(attente);                                                  // plusieurs commandes d'affilee = un seul lancement
      attente = setTimeout(function () { lancer(t); }, DELAI);
    });
  }

  return { init: init };
})();
