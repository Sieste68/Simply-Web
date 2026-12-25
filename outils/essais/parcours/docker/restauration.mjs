// Restauration par le bouton, cas du déménagement : sauvegarde d'une installation (« source »),
// restaurée dans une installation neuve (« cible », autre clé). Image Docker d'essai, port 18080.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
const phase = process.argv[2];
const base = 'http://localhost:18080';
const FICHIER = 'source.sauvegarde';
const PHRASE = 'phrase de la source très longue';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR', acceptDownloads: true })).newPage();
page.setDefaultTimeout(10000);
const journal = [];
page.on('console', (m) => m.type() === 'error' && journal.push(m.text().slice(0, 200)));
const etape = async (nom, f) => {
  try { await f(); console.log('OK   ', nom); }
  catch (e) { console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/restauration-echec.png' }); throw e; }
};
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const premier = async (Initiales, MotDePasse) => {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales, Nom: 'Essai', Prenom: 'Eve', Email: 'e@exemple.fr', MotDePasse, Confirmation: MotDePasse });
  await connecter(Initiales, MotDePasse);
};
const connecter = async (Initiales, MotDePasse) => {
  await page.goto(base + '/');
  await page.getByLabel('Initiales').fill(Initiales);
  await page.getByLabel('Mot de passe').fill(MotDePasse);
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
};
try {
  if (phase === 'source') {
    await etape('source : données, RIB chiffré, phrase, téléchargement', async () => {
      await premier('JD', 'Secret-source-2026!');
      await api('POST', '/parametres/sauvegardes/cle', { Phrase: PHRASE, Confirmation: PHRASE });
      const m = await api('POST', '/membres', { Actif: true, Nom: 'Demenage', Prenom: 'Essai' });
      await api('PUT', `/membres/${m.PK_UUID}/rib`, { Banque: 'Banque essai', IBAN: 'FR76 3000 6000 0112 3456 7890 189', BIC: 'AGRIFRPP' });
      const b64 = await page.evaluate(async () => { const r = await fetch('/api/parametres/sauvegardes/telechargement'); const o = new Uint8Array(await r.arrayBuffer()); let s = ''; for (const x of o) s += String.fromCharCode(x); return btoa(s); });
      await writeFile(FICHIER, Buffer.from(b64, 'base64'));
      console.log('      sauvegarde :', (await readFile(FICHIER)).length, 'octets');
    });
  } else {
    await etape('cible : installation neuve, envoi de la sauvegarde', async () => {
      await premier('NV', 'Secret-cible-2026!');
      await page.getByRole('menuitem', { name: 'Paramètres', exact: true }).first().click();
      await page.getByRole('tab', { name: 'Sauvegardes' }).click();
      await page.getByText('Restaurer cette sauvegarde').waitFor();
      await page.locator('input[type=file][accept=".sauvegarde"]').setInputFiles(FICHIER);
      await page.getByText('Sauvegarde reçue').waitFor();
      await page.getByLabel('Phrase secrète de la sauvegarde').fill('pas la bonne phrase');
      await page.getByRole('button', { name: /Restaurer cette sauvegarde/ }).click();
      await page.getByText('Phrase secrète incorrecte pour cette sauvegarde').waitFor();
      await page.getByLabel('Phrase secrète de la sauvegarde').fill(PHRASE);
      await page.getByRole('button', { name: /Restaurer cette sauvegarde/ }).click();
    });
    await etape('cible : confirmation (sans sauvegarde de sécurité possible) et REMPLACER exigé', async () => {
      const f = page.getByRole('dialog', { name: 'Remplacer toutes les données ?' });
      await f.getByText('Aucune sauvegarde de sécurité possible').waitFor();
      assert.ok(await f.getByRole('button', { name: 'Restaurer' }).isDisabled());
      await page.screenshot({ path: 'vues/restauration-confirmation.png' });
      await f.getByLabel('Confirmation').fill('REMPLACER');
      await f.getByRole('button', { name: 'Restaurer' }).click();
    });
    await etape('cible : avancement puis réussite, clé remplacée signalée', async () => {
      const f = page.getByRole('dialog', { name: 'Restauration' });
      await f.getByText('Sauvegarde restaurée').waitFor({ timeout: 60000 });
      await f.getByText('clé de chiffrement de l’installation a été remplacée').waitFor();
      await page.screenshot({ path: 'vues/restauration-fin.png' });
      await f.getByRole('button', { name: 'Se reconnecter' }).click();
      await page.getByLabel('Initiales').waitFor();
    });
    await etape('cible : ancien compte refusé, compte de la sauvegarde accepté, RIB lisible', async () => {
      await page.getByLabel('Initiales').fill('NV');
      await page.getByLabel('Mot de passe').fill('Secret-cible-2026!');
      await page.getByRole('button', { name: /connecter/i }).click();
      await page.getByText(/incorrects/).waitFor();
      await connecter('JD', 'Secret-source-2026!');
      await page.locator('.ant-table-row', { hasText: 'DEMENAGE' }).waitFor();
      const [m] = await api('GET', '/membres?filtre=tous');
      const rib = await api('GET', `/membres/${m.PK_UUID}/rib`);
      assert.equal(rib.IBAN.replace(/\s/g, ''), 'FR7630006000011234567890189');
    });
  }
} finally {
  console.log('journal:', journal);
  await nav.close();
}
