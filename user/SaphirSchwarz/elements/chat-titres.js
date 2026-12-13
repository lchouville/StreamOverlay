// Presidence du chat, dans une petite boite en haut du cadre du chat :
//   !president <pseudo> / !presidente <pseudo> (ou en reponse a un message) ; !president off
// SaphirSchwarz et ElweCelebrindal seulement. Gardee 12 h dans le localStorage (partage entre les scenes).
// Charger apres twitch-chat.js et constellations.js.
var ChatTitres = (function () {
  var SESSION = 12 * 3600000, ELECTEURS = ['saphirschwarz', 'elwecelebrindal'], couleurs = {}, boite = null, president = {};
  try { president = JSON.parse(localStorage.getItem('saphir-president')) || {}; } catch (e) { /* stockage indisponible */ }

  function afficher(nouveau) {
    boite.textContent = '';
    boite.hidden = !president.nom || Date.now() - president.ts >= SESSION;
    if (boite.hidden) return;
    var ligne = document.createElement('span'), nom = document.createElement('b');
    var pronom = typeof ChatPronoms !== 'undefined' ? ChatPronoms.de(president.nom) : '';   // !pronom passe avant la commande utilisee
    var titre = pronom === 'iel' ? 'Président·e' : pronom === 'elle' || (!pronom && president.elle) ? 'Présidente' : 'Président';
    ligne.textContent = '👑 ' + titre + ' du chat ';
    nom.textContent = president.nom; nom.style.color = Constellations.clair(president.couleur);
    ligne.appendChild(nom); boite.appendChild(ligne);
    if (nouveau) ligne.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
  }

  function message(msg) {
    var tags = msg.tags || {}, ts = msg.ts || Date.now();
    if (tags.color) couleurs[msg.login] = tags.color;
    var parent = tags['reply-parent-display-name'], texte = msg.texte || '';
    if (parent) texte = texte.replace(/^@\S+\s+/, '');              // Twitch prefixe une reponse par "@pseudo "
    var c = /^!pr[eé]sident(e?)(?:\s+(\S+))?\s*$/i.exec(texte);
    if (!c || ELECTEURS.indexOf(msg.login) < 0 || Date.now() - ts >= SESSION) return;
    var cible = (c[2] || parent || '').replace(/^@/, ''), off = /^(off|stop)$/i.test(cible);
    if (ts <= (president.ts || 0) || !/^\w{1,25}$/.test(cible)) return;   // historique rejoue : deja prise en compte
    president = { nom: off ? '' : cible, elle: !!c[1], couleur: couleurs[cible.toLowerCase()], ts: ts };
    try { localStorage.setItem('saphir-president', JSON.stringify(president)); } catch (e) { /* stockage indisponible */ }
    afficher(true);
  }

  return {
    message: message,
    rafraichir: function () { if (boite) afficher(); },
    init: function (element) {
      boite = element;
      afficher();
      var chaine = new URLSearchParams(location.search).get('chaine') || 'saphirschwarz';
      ecouterChatTwitch.historique(chaine, message);
      ecouterChatTwitch(chaine, message);
    }
  };
})();
