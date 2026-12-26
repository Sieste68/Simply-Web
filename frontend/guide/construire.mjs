// Construit le guide d'utilisation : pages Markdown (guide/pages) → pages HTML autonomes.
// Sortie par défaut : public/guide (copiée par Vite dans l'interface, servie sous /guide/).
// Le même dossier se dépose tel quel sur le site de QualiSoft : liens relatifs, aucun script,
// rien de chargé depuis Internet.
//
//   node guide/construire.mjs                  → public/guide, version VITE_VERSION (sinon « dev »)
//   VITE_VERSION=0.9.0 node guide/construire.mjs --sortie /chemin/du/site/guide
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const ICI = dirname(fileURLToPath(import.meta.url));
const argSortie = process.argv.indexOf('--sortie');
const SORTIE = argSortie > 0 ? process.argv[argSortie + 1] : join(ICI, '..', 'public', 'guide');
const VERSION = process.env.VITE_VERSION || 'dev';

/** Pages dans l'ordre du sommaire ; une page sans fichier est simplement absente. */
const PAGES = [
  { nom: 'index', titre: 'Sommaire', source: join(ICI, 'pages', 'index.md') },
  { nom: 'demarrer', titre: 'Démarrer', source: join(ICI, 'pages', 'demarrer.md') },
  { nom: 'membres', titre: 'Membres', source: join(ICI, 'pages', 'membres.md') },
  // Guide d'installation : dossier « installation » du dépôt (copié aussi dans l'image Docker)
  {
    nom: 'installation',
    titre: 'Installation',
    source: join(ICI, '..', '..', 'installation', 'INSTALLATION.md'),
  },
].filter((p) => existsSync(p.source));

const NOMS = new Set(PAGES.map((p) => p.nom));

/** Identifiant d'ancre lisible : « Créer une fiche » → « creer-une-fiche ». */
function ancre(texte) {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function echapper(texte) {
  return texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Transforme une page ; renvoie le HTML et ses titres de niveau 2 (« Sur cette page »). */
function transformer(source) {
  const titres = [];
  const dejaVus = new Map();
  const marked = new Marked({
    gfm: true,
    walkTokens(jeton) {
      // Lien vers une autre page du guide : x.md → x.html (INSTALLATION.md → installation.html)
      if (jeton.type === 'link' && /^[\w-]+\.md(#.*)?$/i.test(jeton.href)) {
        const [fichier, suite = ''] = jeton.href.split('#');
        const nom = fichier.replace(/\.md$/i, '').toLowerCase();
        jeton.href = NOMS.has(nom) ? `${nom}.html${suite ? `#${suite}` : ''}` : '#';
      }
    },
    renderer: {
      heading({ tokens, depth }) {
        const contenu = this.parser.parseInline(tokens);
        let id = ancre(contenu) || 'section';
        const n = dejaVus.get(id) ?? 0;
        dejaVus.set(id, n + 1);
        if (n) id = `${id}-${n + 1}`;
        if (depth === 2) titres.push({ id, contenu });
        return `<h${depth} id="${id}">${contenu}</h${depth}>\n`;
      },
      // Encadrés : « > **Attention** … » (orange), « > **Conseil** … » (vert), sinon bleu
      blockquote({ tokens }) {
        const contenu = this.parser.parse(tokens);
        const genre = /^<p><strong>Attention/.test(contenu)
          ? 'attention'
          : /^<p><strong>Conseil/.test(contenu)
            ? 'conseil'
            : 'note';
        return `<aside class="encadre ${genre}">${contenu}</aside>\n`;
      },
      // Liens extérieurs : nouvel onglet, sans transmettre la page d'origine
      link({ href, title, tokens }) {
        const texte = this.parser.parseInline(tokens);
        const exterieur = /^https?:\/\//.test(href);
        return `<a href="${echapper(href)}"${title ? ` title="${echapper(title)}"` : ''}${
          exterieur ? ' target="_blank" rel="noopener noreferrer"' : ''
        }>${texte}</a>`;
      },
    },
  });
  return { html: marked.parse(source), titres };
}

function page({ nom, titre }, html, titres, rang) {
  const precedente = PAGES[rang - 1];
  const suivante = PAGES[rang + 1];
  const sommaire = PAGES.map(
    (p) =>
      `<li><a href="${p.nom}.html"${p.nom === nom ? ' aria-current="page"' : ''}>${echapper(p.titre)}</a></li>`,
  ).join('\n        ');
  const surCettePage =
    titres.length > 1
      ? `<nav class="sur-cette-page" aria-label="Sur cette page">
        <p>Sur cette page</p>
        <ul>
          ${titres.map((t) => `<li><a href="#${t.id}">${t.contenu}</a></li>`).join('\n          ')}
        </ul>
      </nav>`
      : '';
  const suite = [
    precedente ? `<a class="precedente" href="${precedente.nom}.html">← ${echapper(precedente.titre)}</a>` : '<span></span>',
    suivante ? `<a class="suivante" href="${suivante.nom}.html">${echapper(suivante.titre)} →</a>` : '<span></span>',
  ].join('\n      ');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${echapper(titre)} · Guide d'utilisation de Simply Asso Web</title>
  <link rel="stylesheet" href="guide.css">
</head>
<body>
  <header class="entete">
    <a class="marque" href="index.html">Simply Asso Web <span>Guide d'utilisation</span></a>
    <span class="version">Version ${echapper(VERSION)}</span>
  </header>
  <div class="cadre">
    <nav class="sommaire" aria-label="Pages du guide">
      <ul>
        ${sommaire}
      </ul>
    </nav>
    <main>
      ${surCettePage}
      <article>
${html}
      </article>
      <nav class="suite" aria-label="Pages voisines">
      ${suite}
      </nav>
    </main>
  </div>
  <footer class="pied">Guide d'utilisation de Simply Asso Web, version ${echapper(VERSION)}.</footer>
</body>
</html>
`;
}

rmSync(SORTIE, { recursive: true, force: true });
mkdirSync(SORTIE, { recursive: true });
cpSync(join(ICI, 'guide.css'), join(SORTIE, 'guide.css'));
if (existsSync(join(ICI, 'images'))) cpSync(join(ICI, 'images'), join(SORTIE, 'images'), { recursive: true });

PAGES.forEach((p, rang) => {
  const { html, titres } = transformer(readFileSync(p.source, 'utf8'));
  writeFileSync(join(SORTIE, `${p.nom}.html`), page(p, html, titres, rang));
});

console.log(`Guide : ${PAGES.length} pages, version ${VERSION}, dans ${SORTIE}`);
