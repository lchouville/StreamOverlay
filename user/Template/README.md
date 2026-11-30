# Template

Base pour creer l'overlay d'un nouveau streamer : copie ce dossier (`user/Template` -> `user/<NomDuStreamer>`), change les variables de `elements/theme.css` et le nom de chaine, ajoute un lien dans `user/index.html`.

| Page | Taille | Role |
|---|---|---|
| `primary-frame/game-frame.html` | 1920x1080 | fond + zone de jeu (1440x810) et cam (420x240) transparentes |
| `primary-frame/blabla-frame.html` | 1920x1080 | idem sans cam |
| `primary-frame/full-frame.html` | 1920x1080 | fond plein (starting soon / ending) |
| `secondary-frame/chat-frame.html` | 420x700 | chat Twitch (a placer en 1500,360) |
| `secondary-frame/timer.html` | 320x110 | timer / compte a rebours (`?time=10:00&label=PAUSE`) |
| `secondary-frame/alert/live.html` | 700x240 | alertes en direct (sub, resub, gift, bits, raid, follow) |

## A personnaliser
- **Couleurs et police** : variables en haut de `elements/theme.css` (tout le reste s'y appuie).
- **Chaine Twitch** : `ta_chaine` dans `chat-frame.html` et `alert/live.html` (ou `?chaine=...` dans l'URL).
- **Zones de jeu / cam** : coordonnees en tete de chaque `primary-frame` (zone de jeu, cam, et trous du masque SVG).
- **Alertes** : textes et icones dans `elements/alert-box.js`, arrivee des cometes dans `_alertArrivee`. Les follows viennent du compteur de followers (anonyme) et de l'annonce d'un bot dans le chat (Fossabot, StreamElements...), voir l'en-tete de `alert/live.html`.

Tout est en HTML/CSS/JS statique, sans compte ni jeton : le chat est lu en lecture seule (IRC anonyme).
