import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR', acceptDownloads: true });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const journal = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && journal.push(m.text().slice(0, 300)));
page.on('pageerror', (e) => journal.push('EXCEPTION ' + e.message));
const vue = (n) => page.screenshot({ path: `vues/${n}.png`, animations: 'disabled' });
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 2500)); await vue('i-echec'); throw e; } };
const telecharge = async (action) => { const [d] = await Promise.all([page.waitForEvent('download'), action()]); const p = `i-${d.suggestedFilename()}`; await d.saveAs(p); return { nom: d.suggestedFilename(), texte: readFileSync(p, 'utf8') }; };
try {
  await page.goto('http://localhost:5199');
  const api = (m, c, data) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, data]);
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-2026!x', Confirmation: 'Secret-2026!x' });
  await api('POST', '/connexion', { Initiales: 'JD', MotDePasse: 'Secret-2026!x' });
  // Depuis le 25/12/2026 : assistant de première ouverture écarté (il couvrirait les écrans)
  await api('GET', '/assistant'); await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' }); await api('PUT', '/assistant', { Etat: 'ecarte' });
  const marie = await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Marie', Civilite: false });
  await api('POST', `/membres/${marie.PK_UUID}/adresses`, { Adresse1: '3 rue Haute', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France', DefautCourrier: true });
  await page.reload();
  const fen = page.getByRole('dialog');

  await etape('fenêtre et modèle', async () => {
    await page.getByRole('button', { name: 'Importer' }).click();
    await fen.getByText('Comment préparer le fichier').click();
    await fen.getByText('Enregistrer sous').waitFor();
    const modele = await telecharge(() => fen.getByRole('button', { name: 'Télécharger le modèle' }).click());
    assert.match(modele.nom, /^Modèle import membres \d{4}-\d{2}-\d{2}\.csv$/);
    assert.match(modele.texte, /^\uFEFF"Nom";"Prénom";"Civilité"/);
    await vue('i1-fenetre');
  });

  await etape('aperçu d\'un fichier Windows-1252 à tabulations', async () => {
    const csv = ['Nom\tPrénom\tCivilité\tCP\tVille\tPortable\tMail\tPointure',
      'Durand\tPaul\tM\t75001\tParis\t0601020304\tpaul@exemple.fr\t42',
      'Martin\tMarie\tMme\t67000\t\t06 11 22 33 44\t\t38',
      'Lefèvre\tAndré\t\t\t\t12\t\t'].join('\r\n');
    writeFileSync('i-import.txt', Buffer.from(csv, 'latin1'));
    await fen.locator('input[type=file]').setInputFiles('i-import.txt');
    await fen.getByText('Colonnes ignorées (titre non reconnu) : Pointure').waitFor();
    await fen.getByText('encodage Windows-1252, séparateur « tabulation »').waitFor();
    for (const t of ['À créer (1)', 'À compléter (1)', 'Refusée (1)']) await fen.getByText(t, { exact: true }).waitFor();
    await fen.getByText('Fiche : MARTIN Marie').waitFor();
    await fen.getByText('Ajout : Tél mobile').waitFor();
    await fen.getByText(/^Tél mobile : « 12 »/).waitFor();
    assert.equal(await fen.getByText('Civilité', { exact: false }).count() >= 1, true);
    await vue('i2-apercu');
  });

  await etape('export des lignes refusées', async () => {
    const refus = await telecharge(() => fen.getByRole('button', { name: 'Exporter les lignes refusées' }).click());
    const lignes = refus.texte.replace(/^\uFEFF/, '').split('\r\n');
    assert.equal(lignes.length, 2);
    assert.match(lignes[0], /"Pointure";"Erreurs/);
    assert.match(lignes[1], /^"Lefèvre";"André".*"Tél mobile : « 12 »/);
  });

  await etape('filtre des lignes', async () => {
    await fen.getByText('Refusée (1)', { exact: true }).click();
    assert.equal(await fen.locator('.ant-table-tbody tr.ant-table-row').count(), 1);
    await fen.getByText('Toutes (3)', { exact: true }).click();
    assert.equal(await fen.locator('.ant-table-tbody tr.ant-table-row').count(), 3);
  });

  await etape('import après confirmation, liste rechargée', async () => {
    await fen.getByRole('button', { name: 'Importer 2 lignes' }).click();
    const conf = page.getByRole('dialog').filter({ hasText: 'Importer les membres ?' });
    await conf.getByText('1 fiche créée, 1 fiche existante complétée. Les lignes refusées ne sont pas importées.').waitFor();
    await conf.getByRole('button', { name: 'Importer' }).click();
    await fen.getByText('Import terminé : 1 fiche(s) créée(s), 1 complétée(s).').waitFor();
    await fen.getByText('Créée', { exact: true }).waitFor();
    assert.equal(await fen.getByRole('button', { name: /^Importer \d/ }).count(), 0);
    await vue('i3-fait');
    await fen.getByRole('button', { name: 'Fermer' }).last().click();
    await page.locator('.ant-table-tbody tr.ant-table-row', { hasText: 'DURAND' }).waitFor();
    const fiche = await api('GET', `/membres/${marie.PK_UUID}`);
    assert.deepEqual(fiche.Contacts.map((c) => c.Coordonnee), ['06 11 22 33 44']);
    await vue('i4-liste');
  });

  await etape('petit écran', async () => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.getByRole('button', { name: 'Importer' }).click();
    await fen.getByRole('button', { name: 'Choisir le fichier', exact: true }).waitFor();
    await fen.locator('input[type=file]').setInputFiles('i-import.txt');
    await fen.getByText('Déjà à jour (2)', { exact: true }).waitFor();
    await page.waitForTimeout(400);
    const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(largeur <= 390, `page trop large : ${largeur}`);
    await vue('i5-telephone');
  });
} finally {
  console.log('journal:', journal);
  await nav.close();
}
