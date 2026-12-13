// Titres elus du chat, dans une petite boite sous la zone de jeu (scenes game et blabla) :
//   !president <pseudo> / !presidente <pseudo> / !ministre <pseudo> (ou en reponse a un message de la personne)
//   !president off / !ministre off : retire le titre
// SaphirSchwarz et ElweCelebrindal seulement. Gardes 12 h dans le localStorage (partage entre les scenes).
// Charger apres twitch-chat.js et constellations.js.
var ChatTitres = (function () {
  var SESSION = 12 * 3600000, ELECTEURS = ['saphirschwarz', 'elwecelebrindal'], couleurs = {}, boite = null;
  function lire(role) { try { return JSON.parse(localStorage.getItem('saphir-' + role)) || {}; } catch (e) { return {}; } }
  var titres = { president: lire('president'), ministre: lire('ministre') };

  function actif(role) { return !!titres[role].nom && Date.now() - titres[role].ts < SESSION; }
  function afficher(nouveau) {
    boite.textContent = '';
    var titre = document.createElement('small'); titre.textContent = 'Gouvernement du chat'; boite.appendChild(titre);
    ['president', 'ministre'].filter(actif).forEach(function (role) {
      var elu = titres[role], ligne = document.createElement('span'), nom = document.createElement('b');
      ligne.textContent = role === 'ministre' ? '🎖️ Ministre du chat ' : '👑 ' + (elu.elle ? 'Présidente' : 'Président') + ' du chat ';
      nom.textContent = elu.nom; nom.style.color = Constellations.clair(elu.couleur);
      ligne.appendChild(nom); boite.appendChild(ligne);
      if (role === nouveau) ligne.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
    });
    boite.hidden = !actif('president') && !actif('ministre');
  }

  function message(msg) {
    var tags = msg.tags || {}, ts = msg.ts || Date.now();
    if (tags.color) couleurs[msg.login] = tags.color;
    var parent = tags['reply-parent-display-name'], texte = msg.texte || '';
    if (parent) texte = texte.replace(/^@\S+\s+/, '');              // Twitch prefixe une reponse par "@pseudo "
    var c = /^!(pr[eé]sident(e?)|ministre)(?:\s+(\S+))?\s*$/i.exec(texte);
    if (!c || ELECTEURS.indexOf(msg.login) < 0 || Date.now() - ts >= SESSION) return;
    var role = c[1].toLowerCase() === 'ministre' ? 'ministre' : 'president';
    var cible = (c[3] || parent || '').replace(/^@/, ''), off = /^(off|stop)$/i.test(cible);
    if (ts <= (titres[role].ts || 0) || !/^\w{1,25}$/.test(cible)) return;   // historique rejoue : deja prise en compte
    titres[role] = { nom: off ? '' : cible, elle: !!c[2], couleur: couleurs[cible.toLowerCase()], ts: ts };
    try { localStorage.setItem('saphir-' + role, JSON.stringify(titres[role])); } catch (e) { /* stockage indisponible */ }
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
