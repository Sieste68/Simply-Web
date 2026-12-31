// Clôture d'un exercice par l'onglet Paramètres, Clôture : aperçu, clôture, verrou, dossier, réouverture.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); return { statut: r.status, corps: t && JSON.parse(t) }; }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
const an = new Date().getFullYear() - 1;
const mouvement = (c) => ({ Recette: true, DateEmission: `${an}-03-10`, Description: 'Buvette', MontantTTC: 100, MontantTVA: 0, TypePaiement: 'CB', NumeroCheque: '', CodeImputation: 'BUVETTE', PieceNumero: '', CotisationSociale: false, ...c });
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }
  assert.equal((await api('POST', '/caisse', mouvement())).statut, 201);
  assert.equal((await api('POST', '/caisse', mouvement({ Recette: false, MontantTTC: 40, CodeImputation: 'MATERIEL', DateEmission: `${an}-04-01` }))).statut, 201);

  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Clôture' }).click();
  await page.getByText('Aucun exercice clos').waitFor();
  await page.getByText(`Prochain exercice : ${an}`).waitFor();
  await page.screenshot({ path: 'vues/cloture-1-onglet.png' });
  ok(`onglet : aucun exercice clos, prochain ${an}`);

  await page.getByRole('button', { name: `Clôturer l’exercice ${an}` }).click();
  const fenetre = page.getByRole('dialog', { name: `Clôturer l’exercice ${an}` });
  await fenetre.getByText('100,00 € de recettes, 40,00 € de dépenses, résultat 60,00 €').waitFor();
  await fenetre.getByText('2 mouvement(s) de caisse non vérifié(s)').waitFor();
  await page.screenshot({ path: 'vues/cloture-2-apercu.png' });
  ok('aperçu : totaux de caisse, avertissement des mouvements non vérifiés');
  await fenetre.getByRole('button', { name: 'Clôturer' }).click();
  await page.getByText('Exercice clôturé').waitFor();
  await page.getByText(`Exercices clos jusqu’au 31/12/${an}`).waitFor();
  await page.getByRole('row').filter({ hasText: String(an) }).getByText('Clos', { exact: true }).waitFor();
  await page.getByText(`L'exercice ${an + 1} n'est pas terminé`).waitFor();
  await page.screenshot({ path: 'vues/cloture-3-close.png' });
  ok('clôture faite : ligne « Clos », exercice suivant pas terminé');

  const refus = await api('POST', '/caisse', mouvement());
  assert.equal(refus.statut, 409);
  assert.match(refus.corps.message, /Exercice clos/);
  ok('mouvement daté dans l’exercice clos refusé (409)');
  const lien = page.getByRole('link', { name: /Dossier/ });
  const pdf = await page.evaluate(async (h) => { const r = await fetch(h); return [r.status, r.headers.get('content-type')]; }, await lien.getAttribute('href'));
  assert.deepEqual(pdf, [200, 'application/pdf']);
  ok('dossier PDF disponible');

  await page.getByRole('button', { name: 'Rouvrir' }).click();
  const rouvrir = page.getByRole('dialog', { name: `Rouvrir l’exercice ${an}` });
  assert.ok(await rouvrir.getByRole('button', { name: 'Rouvrir' }).isDisabled());
  await rouvrir.getByLabel('Motif').fill('Facture oubliée');
  await rouvrir.getByRole('button', { name: 'Rouvrir' }).click();
  await page.getByText('Exercice rouvert').waitFor();
  await page.getByText('par AD : Facture oubliée').waitFor();
  await page.getByText('Aucun exercice clos').waitFor();
  await page.screenshot({ path: 'vues/cloture-4-rouverte.png' });
  assert.equal((await api('POST', '/caisse', mouvement({ MontantTTC: 5 }))).statut, 201);
  ok('réouverture : motif exigé, trace affichée, saisie de nouveau permise');
  assert.deepEqual(erreurs, []);
  ok('aucune erreur de page');
} catch (e) { await page.screenshot({ path: 'vues/cloture-echec.png' }); throw e; } finally { await nav.close(); }
