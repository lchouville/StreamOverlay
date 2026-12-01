// Lit l'historique recent du chat Twitch et applique les commandes !ciel / !modo sur les fichiers de la branche `ciel-data`.
//   node ciel-update.js <dossier-des-donnees>
// Les regles des commandes sont dans user/SaphirSchwarz/elements/ciel-regles.js (partagees avec la carte du ciel).
// Variable d'environnement : STREAMER (login de la chaine). Facultatif (tests) : CHAT_SOURCE = fichier JSON de lignes IRC brutes.
// Les messages viennent du service public recent-messages.robotty.de (lecture seule, sans compte ni jeton) ; le pseudo de
// l'auteur est celui donne par Twitch dans la ligne IRC, il ne peut pas etre usurpe. Sortie standard : un message de commit
// si des commandes ont ete traitees, rien sinon.
//
// ciel.json : { "viewers": [ { "login": "alice", "nom": "Alice" }, ... ], "dernier": { "follow": "...", "sub": "...", "gift": "..." } }
//   dernier : dernier pseudo connu pour chaque banniere (follow/sub/gift), lu par elements/banniere.js. Pas touche par ce
//   script (aucune commande ne le modifie) : a mettre a jour a la main sur la branche ciel-data en attendant mieux.
// modo.json : { "droits": { "ciel": ["modo"], "modo": [] }, "roles": { "bob": "modo", "carl": "vip-ciel" } }
//   roles  : pseudo -> role. Un role ne donne des droits que s'il figure dans `droits`.
//   droits : commande -> roles autorises a l'utiliser avec une cible. Le streamer peut toujours tout faire.
// etat.json : { "dernier": <ts> }  heure (ms) de la derniere commande traitee : on ne rejoue jamais deux fois une commande.
//
//   !ciel                         la personne s'ajoute a la carte
//   !ciel <pseudo> add|remove     ajoute / retire quelqu'un (droits.ciel)
//   !modo <pseudo> add [role]     donne un role (defaut "modo") (droits.modo : streamer seulement par defaut)
//   !modo <pseudo> remove         retire le role
const fs = require('fs');
const path = require('path');

// Les regles (qui peut faire quoi) sont dans le meme fichier que celui de la carte du ciel, pour que les deux donnent le meme resultat.
const { commandes, appliquer, normaliser, norm, completerCouleur } = require('../../user/SaphirSchwarz/elements/ciel-regles.js');

// ---- lecture du chat -------------------------------------------------------------------
function lireTags(brut) {
  const tags = {};
  (brut || '').split(';').forEach(t => { const i = t.indexOf('='); tags[t.slice(0, i)] = t.slice(i + 1).replace(/\\s/g, ' ').replace(/\\:/g, ';').replace(/\\\\/g, '\\'); });
  return tags;
}
function messages(lignes) {
  const out = [];
  lignes.forEach(l => {
    // Le ":" avant le texte est facultatif : robotty le supprime quand le message tient en un seul mot ("PRIVMSG #chaine !ciel").
    const m = /^(?:@(\S+) )?:(\w+)!\S+ PRIVMSG #\S+ :?(.*)$/.exec(l); if (!m) return;
    const tags = lireTags(m[1]);
    out.push({ login: m[2].toLowerCase(), nom: tags['display-name'] || m[2], couleur: tags.color || '', reponse: (tags['reply-parent-user-login'] || '').toLowerCase(), nomReponse: tags['reply-parent-display-name'] || '', texte: m[3].trim(), ts: parseInt(tags['tmi-sent-ts'], 10) || 0 });
  });
  return out.sort((a, b) => a.ts - b.ts);
}
// ---- programme -------------------------------------------------------------------------
async function main() {
  const dossier = process.argv[2], streamer = norm(process.env.STREAMER);
  const lire = (f, defaut) => { try { return JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8')); } catch (e) { return defaut; } };
  const etat = Object.assign(normaliser(lire('ciel.json', {}), lire('modo.json', {})), { dernier: Number(lire('etat.json', {}).dernier) || 0 });
  const { ciel, modo } = etat;

  let lignes;
  if (process.env.CHAT_SOURCE) lignes = JSON.parse(fs.readFileSync(process.env.CHAT_SOURCE, 'utf8'));
  else {
    const r = await fetch('https://recent-messages.robotty.de/api/v2/recent-messages/' + encodeURIComponent(streamer) + '?hide_moderation_messages=true&limit=800');
    if (!r.ok) { console.error('Historique indisponible (' + r.status + ')'); process.exit(0); }
    lignes = ((await r.json()).messages) || [];
  }

  const faits = []; let dernier = etat.dernier;
  const vues = {}, nomsVus = {};                                                            // dernier couleur vue pour chaque pseudo (pour les reponses)
  for (const m of messages(lignes)) {
    if (m.couleur) vues[m.login] = m.couleur;
    nomsVus[m.login] = m.nom;
    if (m.ts <= etat.dernier) continue;
    if (m.reponse) m.couleurReponse = vues[m.reponse];
    const cs = commandes(m); if (!cs.length) continue;
    dernier = Math.max(dernier, m.ts);
    for (const c of cs) {                                                       // une commande par pseudo vise
      if (c.cible && nomsVus[c.cible]) c.nomCible = nomsVus[c.cible];           // pseudo avec ses majuscules, tel qu'il s'ecrit dans le chat
      if (c.cible && !c.couleurCible) c.couleurCible = vues[c.cible] || '';    // 1) couleur vue dans le chat recent
      const r = appliquer(etat, streamer, c);
      if (r) { faits.push(c.commande + ' ' + r); if (r.startsWith('ajoute') && await completerCouleur(etat, c)) faits.push('couleur ' + c.cible); }   // 2) sinon, service ivr
      else console.error('Ignore : ' + c.par + ' ' + c.commande + ' ' + (c.cible || '') + ' ' + c.action);
    }
  }
  if (dernier === etat.dernier) process.exit(0);                              // aucune nouvelle commande

  fs.mkdirSync(dossier, { recursive: true });
  // Un viewer par ligne : diffs lisibles, et pas de ligne de plusieurs Mo.
  fs.writeFileSync(path.join(dossier, 'ciel.json'), '{"viewers":[\n' + ciel.viewers.map(v => JSON.stringify(v)).join(',\n') + '\n],"dernier":' + JSON.stringify(ciel.dernier) + '}\n');
  fs.writeFileSync(path.join(dossier, 'modo.json'), JSON.stringify({ droits: modo.droits, roles: modo.roles }, null, 1) + '\n');
  fs.writeFileSync(path.join(dossier, 'etat.json'), JSON.stringify({ dernier }) + '\n');
  console.log(faits.length ? faits.slice(0, 5).join(', ') + (faits.length > 5 ? ' (+' + (faits.length - 5) + ')' : '') : 'commandes sans effet');
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { messages };
