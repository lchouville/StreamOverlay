// Scanne user/<Nom>/{view-test,primary-frame,secondary-frame,elements} pour lister les pages html
// disponibles, et ecrit user/manifest.json. Evite de maintenir la liste a la main dans user/index.html
// (qui charge ce fichier au demarrage). A relancer (node build-manifest.js, ou npm run manifest dans
// tools/) apres l'ajout/suppression d'une page ; le deploy GitHub Pages le relance aussi (voir
// .github/workflows/pages.yml), au cas ou on l'oublie.
const fs = require('fs');
const path = require('path');

const USER_DIR = path.resolve(__dirname, '../user');
const DOSSIERS = ['view-test', 'primary-frame', 'secondary-frame', 'elements'];

function lister(dir, prefix = []) {
  if (!fs.existsSync(dir)) return [];
  let fichiers = [];
  for (const nom of fs.readdirSync(dir).sort()) {
    if (nom === 'archive' || nom.startsWith('.')) continue;                  // vieilles versions, pas dans la liste
    const p = path.join(dir, nom);
    if (fs.statSync(p).isDirectory()) fichiers = fichiers.concat(lister(p, [...prefix, nom]));
    else if (nom.endsWith('.html')) fichiers.push([...prefix, nom].join('/'));
  }
  return fichiers;
}

const manifest = {};
for (const nomUtilisateur of fs.readdirSync(USER_DIR).sort()) {
  if (nomUtilisateur === 'Template') continue;                               // maquette pour un nouvel utilisateur, pas un vrai overlay
  const dirUtilisateur = path.join(USER_DIR, nomUtilisateur);
  if (!fs.statSync(dirUtilisateur).isDirectory()) continue;
  const pages = {};
  for (const dossier of DOSSIERS) pages[dossier] = lister(path.join(dirUtilisateur, dossier));
  if (Object.values(pages).some(l => l.length)) manifest[nomUtilisateur] = pages;
}

fs.writeFileSync(path.join(USER_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('user/manifest.json ecrit :', Object.keys(manifest).join(', '));
