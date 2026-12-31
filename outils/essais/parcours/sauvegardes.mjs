import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR', acceptDownloads: true });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const journal = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && journal.push(m.text().slice(0, 300)));
page.on('pageerror', (e) => journal.push('EXCEPTION ' + e.message));
const vue = (n) => page.screenshot({ path: `vues/${n}.png`, animations: 'disabled', fullPage: true });
const bouton = (n) => page.getByRole('button', { name: new RegExp(`(^|loading )${n}$`) });
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 2500)); await vue('echec'); throw e; } };
try {
  await page.goto('http://localhost:5199');
  const api = (m, c, data) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, data]);
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-2026!x', Confirmation: 'Secret-2026!x' });
  await api('POST', '/connexion', { Initiales: 'JD', MotDePasse: 'Secret-2026!x' });
  // Depuis le 25/12/2026 : assistant de première ouverture écarté (il couvrirait les écrans)
  await api('GET', '/assistant'); await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' }); await api('PUT', '/assistant', { Etat: 'ecarte' });
  await api('POST', '/membres', { Actif: true, Nom: 'Éloi', Prenom: 'Marc' });
  await page.reload();
  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Sauvegardes' }).click();

  await etape('sans phrase : avertissement, boutons grisés', async () => {
    await page.getByText('Aucune sauvegarde tant que la phrase secrète n’est pas choisie').waitFor();
    assert.equal(await page.getByRole('link', { name: /Télécharger une sauvegarde/ }).count() + await bouton('Télécharger une sauvegarde').count() > 0, true);
    assert.equal(await bouton('Sauvegarder maintenant dans le dossier').isDisabled(), true);
    await vue('s1-sans-phrase');
  });

  await etape('phrase : contrôles de saisie puis choix confirmé', async () => {
    const phrase = page.getByLabel('Phrase secrète', { exact: true });
    const conf = page.getByLabel('La même phrase, une seconde fois');
    await phrase.fill('court'); await conf.fill('autre'); await bouton('Choisir la phrase').click();
    await page.getByText('Au moins 12 caractères', { exact: true }).waitFor();
    await page.getByText('Les deux phrases diffèrent').waitFor();
    await page.getByText('Notez d’abord la phrase').waitFor();
    await vue('s2-controles');
    await phrase.fill('le chat dort sur le clavier'); await conf.fill('le chat dort sur le clavier');
    await page.getByText('J’ai noté la phrase et je la range en lieu sûr').click();
    await bouton('Choisir la phrase').click();
    const fen = page.getByRole('dialog');
    await fen.locator('.ant-modal-confirm-title', { hasText: 'Choisir cette phrase secrète ?' }).waitFor();
    await vue('s3-confirmation');
    await fen.getByRole('button', { name: 'Choisir la phrase' }).click();
    await page.getByText(/^Phrase choisie le \d\d\/\d\d\/\d{4} par JD$/).waitFor();
    await page.getByText(/Clé des sauvegardes : [0-9A-F]{16}\./).waitFor();
  });

  await etape('vérification de la phrase', async () => {
    const champ = page.getByLabel('Vérifier que je m’en souviens');
    await champ.fill('le chien dort sur le clavier'); await bouton('Vérifier').click();
    await page.getByText('Ce n’est pas la phrase choisie').waitFor();
    await champ.fill('le chat dort sur le clavier'); await bouton('Vérifier').click();
    await page.getByText('C’est la bonne phrase').waitFor();
  });

  await etape('téléchargement d’une sauvegarde chiffrée', async () => {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByText('Télécharger une sauvegarde', { exact: true }).last().click()]);
    assert.match(dl.suggestedFilename(), /^simply-asso-\d{4}-\d{2}-\d{2}-\d{6}\.sauvegarde$/);
    await dl.saveAs('telech7/manuelle.sauvegarde');
    const b = readFileSync('telech7/manuelle.sauvegarde');
    assert.equal(b.subarray(0, 21).toString(), 'SIMPLYASSO-SAUVEGARDE');
    assert.equal(b.includes(Buffer.from('Éloi')), false);
    console.log('      taille', b.length, 'octets');
  });

  await etape('sauvegarde dans le dossier, liste, téléchargement depuis la liste', async () => {
    await bouton('Sauvegarder maintenant dans le dossier').click();
    await page.getByText('Sauvegarde déposée dans le dossier').waitFor();
    await page.getByRole('row').filter({ hasText: /^auto-/ }).first().waitFor();
    await page.getByText(/^Dernière : /).waitFor();
    await vue('s4-avec-phrase');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('row').filter({ hasText: /auto-/ }).getByText('Télécharger').click()]);
    assert.match(dl.suggestedFilename(), /^auto-.*\.sauvegarde$/);
  });

  await etape('téléphone', async () => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.waitForTimeout(300);
    await vue('s5-telephone');
  });
} finally {
  console.log('journal:', journal.length ? journal : 'vide');
  await nav.close();
}
