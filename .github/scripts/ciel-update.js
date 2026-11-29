// Applique une commande de chat (!ciel / !modo) sur les fichiers de donnees de la branche `ciel-data`.
//   node ciel-update.js <dossier-des-donnees>
// Entrees par variables d'environnement (jamais interpolees dans un shell) : STREAMER, COMMANDE, PAR, CIBLE, ACTION, NOM, ROLE.
// Les droits sont verifies ICI, c'est la seule verification qui fait foi (celle de l'overlay OBS n'evite que du bruit).
// Sortie standard : un message de commit si quelque chose a change, rien sinon.
//
// ciel.json : { "viewers": [ { "login": "alice", "nom": "Alice" }, ... ] }   (ordre d'arrivee = ordre dans la spirale)
// modo.json : { "droits": { "ciel": ["modo"], "modo": [] }, "roles": { "bob": "modo", "carl": "vip-ciel" } }
//   roles  : pseudo -> role. Un role ne donne des droits que s'il figure dans `droits`.
//   droits : commande -> roles autorises a l'utiliser avec une cible. Le streamer peut toujours tout faire.
const fs = require('fs');
const path = require('path');

const dossier = process.argv[2];
const E = process.env;
const LOGIN = /^[a-z0-9_]{1,25}$/, ROLE = /^[a-z0-9_-]{1,20}$/, MAX_VIEWERS = 2000000;
const norm = t => String(t || '').trim().replace(/^@/, '').toLowerCase();
const streamer = norm(E.STREAMER), commande = norm(E.COMMANDE), par = norm(E.PAR), cible = norm(E.CIBLE), action = norm(E.ACTION);
const role = norm(E.ROLE);

const lire = (f, defaut) => { try { return JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8')); } catch (e) { return defaut; } };
const ciel = lire('ciel.json', { viewers: [] }); if (!Array.isArray(ciel.viewers)) ciel.viewers = [];
const modo = lire('modo.json', {});
modo.droits = Object.assign({ ciel: ['modo'], modo: [] }, modo.droits || {});
modo.roles = (modo.roles && typeof modo.roles === 'object') ? modo.roles : {};
const avant = JSON.stringify([ciel, modo]);

function refus(raison) { console.error('Refuse : ' + raison); process.exit(0); }
if (!LOGIN.test(par)) refus('auteur invalide');
if (cible && !LOGIN.test(cible)) refus('cible invalide');
if (cible && action !== 'add' && action !== 'remove') refus('action invalide (add/remove)');
const peut = cmd => par === streamer || (modo.droits[cmd] || []).includes(modo.roles[par]);

let message = '';
if (commande === 'ciel') {
  const login = cible || par;                                               // sans cible : la personne s'ajoute elle-meme
  if (cible && !peut('ciel')) refus(par + ' n\'a pas le droit de gerer le ciel');
  const i = ciel.viewers.findIndex(v => v.login === login);
  if (!cible || action === 'add') {
    if (i < 0) {
      if (ciel.viewers.length >= MAX_VIEWERS) refus('ciel plein');
      const nom = String(E.NOM || '').replace(/[^\w]/g, '').slice(0, 25);
      ciel.viewers.push({ login, nom: nom.toLowerCase() === login ? nom : login });   // le pseudo affiche ne peut differer du login que par la casse
      message = 'ciel: ajoute ' + login;
    }
  } else if (i >= 0) { ciel.viewers.splice(i, 1); message = 'ciel: retire ' + login; }
} else if (commande === 'modo') {
  if (!peut('modo')) refus(par + ' n\'a pas le droit de gerer les roles');
  if (!cible || cible === streamer) refus('cible inutile');
  if (action === 'add') {
    const r = role || 'modo';
    if (!ROLE.test(r)) refus('role invalide');
    if (modo.roles[cible] !== r) { modo.roles[cible] = r; message = 'modo: ' + cible + ' = ' + r; }
  } else if (cible in modo.roles) { delete modo.roles[cible]; message = 'modo: retire ' + cible; }
} else refus('commande inconnue');

if (JSON.stringify([ciel, modo]) === avant) process.exit(0);                 // rien n'a change
fs.mkdirSync(dossier, { recursive: true });
// Un viewer par ligne : diffs lisibles, et pas de ligne de plusieurs Mo.
fs.writeFileSync(path.join(dossier, 'ciel.json'), '{"viewers":[\n' + ciel.viewers.map(v => JSON.stringify(v)).join(',\n') + '\n]}\n');
fs.writeFileSync(path.join(dossier, 'modo.json'), JSON.stringify({ droits: modo.droits, roles: modo.roles }, null, 1) + '\n');
console.log(message || 'mise a jour');
