// Construit le guide d'utilisation : pages Markdown (guide/pages) → pages HTML autonomes.
// Sortie par défaut : public/guide (copiée par Vite dans l'interface, servie sous /guide/).
// Le même dossier se dépose tel quel sur le site de QualiSoft : liens relatifs, aucun script,
// rien de chargé depuis Internet.
//
// Deux éditions, tirées des mêmes pages (décision du 26/12/2026) :
//   - utilisateur (par défaut) : sans rien de réservé aux administrateurs ; lisible sans connexion, publiée sur le site ;
//   - complète (--complet) : tout, servie par le serveur aux seuls administrateurs connectés (/api/guide-complet/).
// Dans les pages : « <!-- administrateur --> … <!-- /administrateur --> » n'est que dans l'édition complète,
// « <!-- utilisateur --> … <!-- /utilisateur --> » que dans l'édition utilisateur ; page entière : `administrateur: true`.
//
//   node guide/construire.mjs                  → public/guide (édition utilisateur), version VITE_VERSION (sinon « dev »)
//   node guide/construire.mjs --complet        → guide-complet (édition complète, hors de public : jamais servie sans contrôle)
//   VITE_VERSION=0.9.0 node guide/construire.mjs --site --sortie /chemin/du/site/guide
// --site : édition utilisateur pour le site de QualiSoft, sans les pages marquées « interne », avec les pages
//          marquées « site » (installation) et les fichiers d'installation à télécharger (dossier « fichiers »).
// « <!-- site --> … <!-- /site --> » n'est que dans l'édition du site.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const ICI = dirname(fileURLToPath(import.meta.url));
const argSortie = process.argv.indexOf('--sortie');
const COMPLET = process.argv.includes('--complet');
const SITE = process.argv.includes('--site');
if (COMPLET && SITE) {
  console.error('--site et --complet ne vont pas ensemble : le site ne reçoit que l’édition utilisateur');
  process.exit(1);
}
const SORTIE =
  argSortie > 0
    ? process.argv[argSortie + 1]
    : COMPLET
      ? join(ICI, '..', 'guide-complet')
      : join(ICI, '..', 'public', 'guide');
const VERSION = process.env.VITE_VERSION || 'dev';

/**
 * Pages dans l'ordre du sommaire ; une page sans fichier est simplement absente.
 * `interne` : dans le guide du logiciel seulement, pas sur le site public.
 * `administrateur` : dans l'édition complète seulement.
 * `site` : page `administrateur` publiée aussi sur le site (le logiciel la garde réservée aux administrateurs).
 */
const PAGES = [
  { nom: 'index', titre: 'Sommaire', source: join(ICI, 'pages', 'index.md') },
  { nom: 'demarrer', titre: 'Démarrer', source: join(ICI, 'pages', 'demarrer.md') },
  { nom: 'membres', titre: 'Membres', source: join(ICI, 'pages', 'membres.md') },
  { nom: 'activites', titre: 'Activités', source: join(ICI, 'pages', 'activites.md') },
  { nom: 'devis', titre: 'Devis', source: join(ICI, 'pages', 'devis.md') },
  { nom: 'factures', titre: 'Factures', source: join(ICI, 'pages', 'factures.md') },
  { nom: 'caisse', titre: 'Caisse', source: join(ICI, 'pages', 'caisse.md') },
  { nom: 'dons', titre: 'Dons et reçus fiscaux', source: join(ICI, 'pages', 'dons.md') },
  { nom: 'bureau', titre: 'Bureau', source: join(ICI, 'pages', 'bureau.md') },
  { nom: 'postit', titre: 'Post-it', source: join(ICI, 'pages', 'postit.md') },
  { nom: 'parametres', titre: 'Paramètres et utilisateurs', source: join(ICI, 'pages', 'parametres.md') },
  { nom: 'licence', titre: "Licence et période d'essai", source: join(ICI, 'pages', 'licence.md') },
  { nom: 'securite', titre: 'Sécurité des données', source: join(ICI, 'pages', 'securite.md') },
  // Migration faite par l'éditeur (décision du 26/12/2026) : pas sur le site public
  { nom: 'reprise', titre: 'Venir de Simply Asso 4D', source: join(ICI, 'pages', 'reprise.md'), interne: true, administrateur: true },
  { nom: 'questions', titre: 'Questions fréquentes', source: join(ICI, 'pages', 'questions.md') },
  // Guide d'installation : dossier « installation » du dépôt (copié aussi dans l'image Docker)
  {
    nom: 'installation',
    titre: 'Installation',
    source: join(ICI, '..', '..', 'installation', 'INSTALLATION.md'),
    administrateur: true,
    site: true,
  },
].filter((p) => existsSync(p.source) && !(SITE && p.interne) && !(p.administrateur && !COMPLET && !(SITE && p.site)));

/** Fichiers d'installation à télécharger, copiés dans « fichiers » (site seulement). */
const FICHIERS_SITE = [
  join(ICI, '..', '..', 'installation', 'compose.yaml'),
  join(ICI, '..', '..', 'installation', 'windows', 'compose.override.yaml'),
  join(ICI, '..', '..', 'installation', 'mettre-a-jour.sh'),
  join(ICI, '..', '..', 'installation', 'windows', 'mettre-a-jour.bat'),
];

/** Garde ou retire les passages réservés à une édition ; un repère mal fermé fait échouer la construction. */
function selonEdition(source, fichier) {
  const garder = { administrateur: COMPLET, utilisateur: !COMPLET, site: SITE };
  const resultat = source.replace(
    /<!-- (administrateur|utilisateur|site) -->\n?([\s\S]*?)<!-- \/\1 -->\n?/g,
    (_, edition, contenu) => (garder[edition] ? contenu : ''),
  );
  if (/<!-- \/?(administrateur|utilisateur|site) -->/.test(resultat)) {
    console.error(`Repère d'édition mal fermé dans ${fichier}`);
    process.exit(1);
  }
  return resultat;
}

const NOMS = new Set(PAGES.map((p) => p.nom));

/** Version publique : retire les lignes de liste qui mènent à une page absente (sommaire). */
function sansPagesAbsentes(source) {
  return source
    .split('\n')
    .filter((ligne) => {
      const lien = /^\s*[-*] .*\]\(([\w-]+)\.md[)#]/.exec(ligne);
      return !lien || NOMS.has(lien[1].toLowerCase());
    })
    .join('\n');
}

/** Identifiant d'ancre lisible : « Créer une fiche » → « creer-une-fiche ». */
function ancre(texte) {
  return texte
    // Apostrophes et entités HTML (« L'empreinte » → « lempreinte »)
    .replace(/&#39;|&apos;|’|'/g, '')
    .replace(/&[a-z]+;|&#\d+;/g, ' ')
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
        jeton.href = `${NOMS.has(nom) ? nom : `PAGE-ABSENTE-${nom}`}.html${suite ? `#${suite}` : ''}`;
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
      // Encadrés : « > **Attention** … » (orange), « > **Conseil** … » (vert),
      // « > **Réservé aux administrateurs** … » (violet), sinon bleu
      blockquote({ tokens }) {
        const contenu = this.parser.parse(tokens);
        const genre = /^<p><strong>Attention/.test(contenu)
          ? 'attention'
          : /^<p><strong>Conseil/.test(contenu)
            ? 'conseil'
            : /^<p><strong>Réservé aux administrateurs/.test(contenu)
              ? 'administrateur'
              : 'note';
        return `<aside class="encadre ${genre}">${contenu}</aside>\n`;
      },
      // Copies d'écran : chargées au défilement, ouvertes en grand au clic
      image({ href, title, text }) {
        const img = `<img src="${echapper(href)}" alt="${echapper(text)}"${title ? ` title="${echapper(title)}"` : ''} loading="lazy">`;
        return /^https?:/.test(href) ? img : `<a class="capture" href="${echapper(href)}">${img}</a>`;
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
    <a class="marque" href="index.html">Simply Asso Web <span>Guide d'utilisation${COMPLET ? ' · édition administrateur' : ''}</span></a>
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

PAGES.forEach((p, rang) => {
  const { html, titres } = transformer(sansPagesAbsentes(selonEdition(readFileSync(p.source, 'utf8'), p.source)));
  writeFileSync(join(SORTIE, `${p.nom}.html`), page(p, html, titres, rang));
});

// Seules les images citées par les pages : une copie d'écran réservée n'est jamais dans l'édition utilisateur
mkdirSync(join(SORTIE, 'images'), { recursive: true });
for (const p of PAGES) {
  for (const [, src] of readFileSync(join(SORTIE, `${p.nom}.html`), 'utf8').matchAll(/<img src="images\/([^"/]+)"/g)) {
    if (existsSync(join(ICI, 'images', src))) cpSync(join(ICI, 'images', src), join(SORTIE, 'images', src));
  }
}

if (SITE) {
  mkdirSync(join(SORTIE, 'fichiers'), { recursive: true });
  for (const f of FICHIERS_SITE) cpSync(f, join(SORTIE, 'fichiers', basename(f)));
}

// Contrôle : chaque lien interne mène à une page et à une ancre qui existent (sinon la construction échoue)
const lues = new Map(PAGES.map((p) => [`${p.nom}.html`, readFileSync(join(SORTIE, `${p.nom}.html`), 'utf8')]));
const ancres = new Map([...lues].map(([f, html]) => [f, new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]));
const casses = [];
for (const [f, html] of lues) {
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|mailto:)|\.css$/.test(href)) continue;
    if (href.startsWith('images/')) continue; // vérifiées avec les <img>
    if (href.startsWith('fichiers/')) {
      if (!existsSync(join(SORTIE, href))) casses.push(`${f} → ${href} (fichier absent)`);
      continue;
    }
    const [fichier, ancreVisee] = href.split('#');
    const cible = fichier || f;
    if (!ancres.has(cible) || (ancreVisee && !ancres.get(cible).has(ancreVisee))) casses.push(`${f} → ${href}`);
  }
}
for (const [f, html] of lues) {
  for (const [, src] of html.matchAll(/<img src="([^"]+)"/g)) {
    if (!/^https?:/.test(src) && !existsSync(join(SORTIE, src))) casses.push(`${f} → ${src} (image absente)`);
  }
}
if (casses.length) {
  console.error(`Liens cassés dans le guide :\n  ${casses.join('\n  ')}`);
  process.exit(1);
}

console.log(`Guide${COMPLET ? ' (édition complète)' : SITE ? ' (site public)' : ''} : ${PAGES.length} pages, version ${VERSION}, dans ${SORTIE}`);
