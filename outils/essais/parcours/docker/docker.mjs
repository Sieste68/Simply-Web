import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const port = process.argv[2] ?? '18080';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1280, height: 800 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(10000);
const journal = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && journal.push(m.text().slice(0, 200)));
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { console.log('ECHEC', nom, '\n', e.message.slice(0, 1500)); await page.screenshot({ path: 'vues/docker-echec.png' }); throw e; } };
try {
  await page.goto(`http://localhost:${port}/`);
  const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: d instanceof Array ? {} : { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
  if (process.argv[3] === 'restauree') {
    await etape('base restaurée : connexion et données', async () => {
      await page.getByLabel('Initiales').fill('JD');
      await page.getByLabel('Mot de passe').fill('Secret-docker-2026!');
      await page.getByRole('button', { name: /connecter/i }).click();
      await page.locator('.ant-table-tbody tr.ant-table-row', { hasText: 'DOCKER' }).waitFor();
      const [m] = await api('GET', '/membres?filtre=tous');
      const photo = await page.evaluate(async (id) => (await fetch(`/api/membres/${id}/photo`)).status, m.PK_UUID);
      assert.equal(photo, 200);
      // Lisible seulement avec la clé de chiffrement de l'installation sauvegardée
      const rib = await api('GET', `/membres/${m.PK_UUID}/rib`);
      assert.equal(rib.IBAN.replace(/\s/g, ''), 'FR7630006000011234567890189');
      await page.screenshot({ path: 'vues/docker-restauree.png' });
    });
  } else {
    await etape('premier utilisateur et connexion (cookie sur localhost)', async () => {
      await page.getByText('Premier utilisateur', { exact: true }).waitFor();
      await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-docker-2026!', Confirmation: 'Secret-docker-2026!' });
      await page.reload();
      await page.getByLabel('Initiales').fill('JD');
      await page.getByLabel('Mot de passe').fill('Secret-docker-2026!');
      await page.getByRole('button', { name: /connecter/i }).click();
      await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
      const cookies = await page.context().cookies();
      assert.ok(cookies.some((c) => c.secure && c.httpOnly), 'cookie de session sécurisé');
    });
    await etape('fiche avec photo (dossier des fichiers)', async () => {
      const m = await api('POST', '/membres', { Actif: true, Nom: 'Docker', Prenom: 'Essai' });
      const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      const etat = await page.evaluate(async ([id, b64]) => { const f = new FormData(); f.append('fichier', new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }), 'p.png'); return (await fetch(`/api/membres/${id}/photo`, { method: 'PUT', body: f })).status; }, [m.PK_UUID, png]);
      assert.ok(etat < 300, 'photo ' + etat);
      await api('PUT', `/membres/${m.PK_UUID}/rib`, { Banque: 'Banque essai', IBAN: 'FR76 3000 6000 0112 3456 7890 189', BIC: 'AGRIFRPP' });
      await page.reload();
      await page.locator('.ant-table-tbody tr.ant-table-row', { hasText: 'DOCKER' }).waitFor();
      await page.screenshot({ path: 'vues/docker-liste.png' });
    });
    await etape('sauvegarde immédiate dans le dossier monté', async () => {
      await api('POST', '/parametres/sauvegardes/cle', { Phrase: 'phrase docker très longue', Confirmation: 'phrase docker très longue' });
      await api('POST', '/parametres/sauvegardes/maintenant');
      const etat = await api('GET', '/parametres/sauvegardes');
      console.log('      fichiers :', JSON.stringify(etat.Fichiers ?? etat).slice(0, 200));
    });
  }
} finally {
  console.log('journal:', journal);
  await nav.close();
}
