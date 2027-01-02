/* Ajouter ici les nouveaux chapitres ; le tri par nom est automatique. */
const fichiers = [
  '0-introduction.md',
  'révolution-ou-prolongement.md',
  'chaine-de-valeur.md',
  'créer-de-la-valeur-ou-réduire-les-coûts.md',
  'son-travail-ou-celui-de-ses-fournisseurs.md',
  'dire-faire-ou-faire-faire.md',
  'produire-ou-relire.md',
  'quels-emplois.md',
  'renforcer-ou-soigner.md',
  'assumer-ou-se-dédouaner.md',
  'amitié-ou-convictions.md',
  'sparadraps-ou-solution-viable.md',
].sort((a, b) => a.localeCompare(b, 'fr'));
const titreDuFichier = fichier => {
  const titre = fichier.replace(/\.md$/i, '').replace(/^\d+[\s._-]*/, '').replace(/-/g, ' ');
  return titre.charAt(0).toLocaleUpperCase('fr') + titre.slice(1);
};
// Le HTML présent dans les sources Markdown reste désactivé.
const md = window.markdownit ? window.markdownit({ html: false }) : null;
function markdown(source) {
  const tokens = md.parse(source, {});
  // Le titre du fichier occupe déjà le niveau h1 de la page.
  for (const token of tokens) {
    if (token.type === 'heading_open' || token.type === 'heading_close') {
      token.tag = `h${Math.min(6, Number(token.tag.slice(1)) + 1)}`;
    }
  }
  return md.renderer.render(tokens, md.options, {});
}
const lienChapitre = fichier => `#${encodeURIComponent(fichier)}`;
const sommaire = document.querySelector('#chapitres');
fichiers.forEach(fichier => {
  const lien = document.createElement('a');
  lien.href = lienChapitre(fichier);
  lien.textContent = titreDuFichier(fichier);
  sommaire.append(lien);
});
let requete = 0;
async function charger() {
  const courante = ++requete;
  let fichier;
  try { fichier = decodeURIComponent(location.hash.slice(1)); } catch { fichier = ''; }
  let index = fichiers.indexOf(fichier);
  if (index < 0) { index = 0; fichier = fichiers[0]; }
  const titre = titreDuFichier(fichier);
  document.title = `${titre} — Problématiques de l’IA`;
  document.querySelector('#titre').textContent = titre;
  const numero = document.querySelector('#numero');
  if (numero) numero.textContent = `Chapitre ${String(index + 1).padStart(2, '0')}`;
  document.querySelector('#position').textContent = `${index + 1} / ${fichiers.length}`;
  [...sommaire.children].forEach((lien, i) => { if (i === index) lien.setAttribute('aria-current', 'page'); else lien.removeAttribute('aria-current'); });
  for (const [id, voisin, prefixe] of [['precedent', index - 1, '← '], ['suivant', index + 1, '']]) {
    const lien = document.getElementById(id);
    if (fichiers[voisin]) { lien.href = lienChapitre(fichiers[voisin]); lien.textContent = prefixe + titreDuFichier(fichiers[voisin]) + (id === 'suivant' ? ' →' : ''); }
    else { lien.removeAttribute('href'); lien.textContent = ''; }
  }
  const texte = document.querySelector('#texte');
  texte.textContent = 'Chargement du chapitre…';
  if (!md) {
    texte.textContent = 'Impossible de charger markdown-it. Vérifiez votre connexion Internet puis rechargez la page.';
    return;
  }
  try {
    const reponse = await fetch(`contenu/${encodeURIComponent(fichier)}`);
    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
    const source = await reponse.text();
    if (courante !== requete) return;
    texte.innerHTML = source.trim() ? markdown(source) : '<p>Ce chapitre reste à écrire.</p>';
  } catch {
    if (courante !== requete) return;
    texte.innerHTML = '<p class="erreur">Impossible de charger ce chapitre. Ouvrez cette page depuis un serveur HTTP local (par exemple avec <code>python -m http.server 8000</code>), puis rendez-vous sur <code>http://localhost:8000</code>.</p>';
  }
}
window.addEventListener('hashchange', () => { charger(); window.scrollTo({ top: 0 }); });
charger();
