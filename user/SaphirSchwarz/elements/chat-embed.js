// Chat Twitch integre a un cadre principal (1920x1080) : iframe de chat-frame.html a (1500,325), qui prend toute la hauteur en "!mode chat" (data-top="<px>" : il s'arrete a cette hauteur, ex. sous le cadre de la cam).
// ?chat=0 le masque, ?chaine=... est transmis. Charger apres twitch-chat.js et chat-mode.js.
(function () {
  if (new URLSearchParams(location.search).get('chat') === '0') return;
  var haut = parseInt(document.currentScript.getAttribute('data-top'), 10) || 0, f = document.createElement('iframe');
  f.src = '../secondary-frame/chat-frame.html' + location.search + (haut ? (location.search ? '&' : '?') + 'haut=' + haut : '');
  f.title = 'Chat';
  f.style.cssText = 'position:absolute;left:1500px;border:0;background:transparent';
  ChatMode.init(function (mode) { const plein = mode === 'chat'; f.style.top = (plein ? haut : 325) + 'px'; f.style.height = (plein ? 1080 - haut : 755) + 'px'; f.style.width = '420px'; });
  document.body.appendChild(f);
})();
