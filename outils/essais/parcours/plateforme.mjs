// Plateforme agréée : réglages, secret jamais réaffiché, lien vers la norme, essai de connexion (faux serveur de jetons).
// Lancer avec : bash lancer.sh plateforme.mjs PLATEFORME_HTTP_PERMIS=oui
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const jetons = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  const bon = req.headers.authorization === 'Basic ' + Buffer.from('client-asso:secret-asso').toString('base64');
  res.statusCode = bon ? 200 : 401;
  res.end(JSON.stringify(bon ? { access_token: 'x', expires_in: 3600 } : { error: 'invalid_client' }));
});
await new Promise((ok) => jetons.listen(0, '127.0.0.1', ok));
const adresseJeton = `http://127.0.0.1:${jetons.address().port}/oauth/token`;
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }

  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Plateforme agréée' }).click();
  const lien = page.getByRole('link', { name: 'AFNOR XP Z12-013' });
  assert.match(await lien.getAttribute('href'), /boutique\.afnor\.org.*xp-z12013/);
  assert.equal(await lien.getAttribute('target'), '_blank');
  ok('lien vers la norme AFNOR XP Z12-013 (nouvel onglet)');
  assert.equal(await page.getByRole('button', { name: 'Tester la connexion' }).isDisabled(), true);

  const p = page.getByRole('tabpanel', { name: 'Plateforme agréée' });
  await p.getByLabel('Nom de la plateforme').fill('Plateforme essai');
  await p.getByLabel("Adresse de l'API").fill('ftp://faux');
  await p.getByLabel("Adresse de l'API").blur();
  await page.getByText("L'adresse doit commencer par https://").first().waitFor();
  await p.getByLabel("Adresse de l'API").fill('https://api.exemple.fr/v1');
  await p.getByLabel("Adresse du jeton d'accès (OAuth 2)").fill(adresseJeton);
  await p.getByLabel('Identifiant client').fill('client-asso');
  await page.getByRole('tabpanel', { name: 'Plateforme agréée' }).getByLabel('Secret client', { exact: true }).fill('mauvais');
  await page.getByRole('button', { name: /Enregistrer/ }).click();
  // L'écran refuse http:// (le serveur l'accepte ici seulement pour l'essai) : passage par l'API pour le faux serveur
  const champ = page.getByText("L'adresse doit commencer par https://");
  if (await champ.count()) {
    await api('PUT', '/parametres/plateforme', { Nom: 'Plateforme essai', AdresseApi: 'https://api.exemple.fr/v1', AdresseJeton: adresseJeton, IdentifiantClient: 'client-asso', Secret: 'mauvais', Mode: 'essai' });
    await page.reload();
    await page.getByRole('menuitem', { name: 'Paramètres' }).click();
    await page.getByRole('tab', { name: 'Plateforme agréée' }).click();
  }
  await page.getByPlaceholder('Enregistré : laisser vide pour le garder').waitFor();
  assert.equal(await page.getByRole('tabpanel', { name: 'Plateforme agréée' }).getByLabel('Secret client', { exact: true }).inputValue(), '');
  ok('réglages enregistrés, secret jamais réaffiché');

  await page.getByRole('button', { name: 'Tester la connexion' }).click();
  await page.getByText(/code 401/).waitFor();
  ok('essai refusé : raison affichée');

  await api('PUT', '/parametres/plateforme', { Nom: 'Plateforme essai', AdresseApi: 'https://api.exemple.fr/v1', AdresseJeton: adresseJeton, IdentifiantClient: 'client-asso', Secret: 'secret-asso', Mode: 'essai' });
  await page.reload();
  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Plateforme agréée' }).click();
  await page.getByRole('button', { name: 'Tester la connexion' }).click();
  await page.getByText('Connexion réussie : la plateforme a délivré un jeton').waitFor();
  await page.screenshot({ path: 'vues/plateforme.png', fullPage: true });
  ok('essai réussi : jeton délivré');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/plateforme-echec.png', fullPage: true });
} finally {
  await nav.close();
  jetons.close();
}
