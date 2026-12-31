// Impression (liste, annuaire avec photos) et export CSV de la liste des membres : liste affichée, filtre et recherche compris.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
// PNG 1 × 1 rouge
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC';
/** PDF du cadre d'impression, rendu à l'adresse du site (photos lues par /api). */
const pdf = async (chemin) => { const p2 = await ctx.newPage(); await p2.goto(base + '/'); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc), { waitUntil: 'networkidle' }); await p2.pdf({ path: chemin, preferCSSPageSize: true }); const n = await p2.evaluate(() => [...document.images].filter((i) => i.naturalWidth > 0).length); await p2.close(); return n; };
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }

  const martin = await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Léa', Civilite: false, Licence: 'L-001', CM: true, Assurance: true, DatedeNaissance: '1990-04-12' });
  await api('POST', `/membres/${martin.PK_UUID}/adresses`, { Adresse1: '3 rue des Lilas', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France' });
  await api('POST', `/membres/${martin.PK_UUID}/contacts`, { Nature: 'Tél mobile', Coordonnee: '0601020304', Principal: true });
  await api('POST', `/membres/${martin.PK_UUID}/contacts`, { Nature: 'Mail perso', Coordonnee: 'lea@exemple.fr', Principal: true });
  await page.evaluate(async ([id, png]) => { const f = new FormData(); f.append('fichier', new Blob([Uint8Array.from(atob(png), (c) => c.charCodeAt(0))], { type: 'image/png' }), 'p.png'); const r = await fetch(`/api/membres/${id}/photo`, { method: 'PUT', body: f }); if (!r.ok) throw new Error('photo ' + r.status); }, [martin.PK_UUID, PNG]);
  await api('POST', '/membres', { Actif: true, Nom: 'Petit', Prenom: 'Tom', Regroupement: martin.PK_UUID });
  await api('POST', '/membres', { Actif: false, Nom: 'Ancien', Prenom: 'Paul', DateSortie: '2020-06-30' });
  await page.reload();
  await page.locator('tbody').getByRole('button', { name: 'MARTIN Léa' }).waitFor();

  // Export : filtre « Membres » (l'ancien n'y est pas)
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter' }).click()]);
  const csv = readFileSync(await d.path(), 'utf8').replace(/^\uFEFF/, '').split('\r\n');
  assert.equal(csv.length, 3);
  assert.match(csv[0], /^"Nom";"Prénom";"Entreprise";"Civilité"/);
  const lea = csv.find((l) => l.startsWith('"MARTIN"'));
  assert.match(lea, /"Madame";"Actif";"12\/04\/1990"/);
  assert.match(lea, /"3 Rue Des Lilas";"";"67000";"Strasbourg";"France";"06 01 02 03 04";"lea@exemple.fr"/);
  assert.match(lea, /"L-001";Oui;Oui;Non/);
  assert.match(csv.find((l) => l.startsWith('"PETIT"')), /"Strasbourg".*"MARTIN Léa"/);
  ok('export CSV : 2 membres du filtre, adresse et contacts, pièces du dossier, payeur');

  // Liste imprimée
  await page.getByRole('button', { name: 'Imprimer' }).click();
  await page.getByRole('menuitem', { name: 'Liste des membres' }).click();
  const f = page.frameLocator('#impression');
  await f.getByText('Liste des membres : Membres').waitFor({ state: 'attached' });
  await f.getByText('2 fiches').waitFor({ state: 'attached' });
  assert.equal(await f.locator('tbody tr.ligne').count(), 2);
  await pdf('vues/membres-liste.pdf');
  ok('liste imprimée : titre avec le filtre, 2 lignes');

  // Colonnes au choix : Ville remplace Adresse et passe en 2e, Signature ajoutée ; choix retenu ; export des mêmes colonnes
  await page.getByRole('button', { name: 'Imprimer' }).click();
  await page.getByRole('menuitem', { name: 'Liste avec colonnes au choix…' }).click();
  const choix = page.getByRole('dialog', { name: 'Colonnes à imprimer ou exporter' });
  await choix.getByText('7 colonnes retenues (paysage)').waitFor();
  await choix.getByRole('checkbox', { name: /Adresse$/ }).uncheck();
  await choix.getByRole('checkbox', { name: /^Ville$/ }).check();
  await choix.getByRole('checkbox', { name: /^Signature$/ }).check();
  for (let i = 0; i < 5; i++) await choix.getByRole('button', { name: 'Monter Ville' }).click();
  await choix.getByText('2. Ville').waitFor();
  await choix.getByRole('button', { name: 'Imprimer' }).click();
  await f.locator('thead th', { hasText: 'Signature' }).waitFor({ state: 'attached' });
  assert.deepEqual(await f.locator('thead th').allInnerTexts(), ['Nom', 'Ville', 'Téléphone / e-mail', 'Licence', 'Certificat médical', 'Assurance', "Droit à l'image", 'Signature']);
  await pdf('vues/membres-colonnes.pdf');
  await choix.getByRole('button', { name: 'Fermer', exact: true }).last().click();
  await page.getByRole('button', { name: 'Imprimer' }).click();
  await page.getByRole('menuitem', { name: 'Liste avec colonnes au choix…' }).click();
  await choix.getByText('2. Ville').waitFor();
  const [d2] = await Promise.all([page.waitForEvent('download'), choix.getByRole('button', { name: 'Exporter' }).click()]);
  const entetes = readFileSync(await d2.path(), 'utf8').replace(/^\uFEFF/, '').split('\r\n')[0];
  assert.equal(entetes, '"Nom";"Ville";"Téléphone / e-mail";"Licence";"Certificat médical";"Assurance";"Droit à l\'image"');
  await choix.getByRole('button', { name: 'Fermer', exact: true }).last().click();
  ok('colonnes au choix : ordre, impression, choix retenu, export des mêmes colonnes (sans la signature)');

  // Étiquettes d'adresses : une par foyer (PETIT est facturé à MARTIN), puis une par membre à partir de la 4e case
  await page.getByRole('button', { name: 'Imprimer' }).click();
  await page.getByRole('menuitem', { name: "Étiquettes d'adresses…" }).click();
  const fe = page.getByRole('dialog', { name: "Étiquettes d'adresses" });
  await fe.getByText('1 étiquette sur 1 planche').waitFor();
  await fe.getByRole('checkbox', { name: /Une seule étiquette par foyer/ }).uncheck();
  await fe.getByText('2 étiquettes sur 1 planche').waitFor();
  await fe.getByLabel("Commencer à l'étiquette n°").fill('4');
  await fe.getByRole('button', { name: 'Imprimer' }).click();
  const ef = page.frameLocator('#impression');
  await ef.locator('.etiquette').first().waitFor({ state: 'attached' });
  assert.equal(await ef.locator('.etiquette').count(), 2);
  assert.deepEqual(await ef.locator('.etiquette').first().evaluate((e) => [e.style.left, e.style.top]), ['0mm', '37.5mm']);
  assert.deepEqual(await ef.locator('.etiquette').first().locator('div').allTextContents(), ['Mme Léa MARTIN', '3 Rue Des Lilas', '67000 STRASBOURG']);
  await pdf('vues/membres-etiquettes.pdf');
  await fe.getByRole('button', { name: 'Fermer', exact: true }).last().click();
  // Réglages gardés (sauf la case de départ, remise à 1)
  await page.getByRole('button', { name: 'Imprimer' }).click();
  await page.getByRole('menuitem', { name: "Étiquettes d'adresses…" }).click();
  await fe.getByText('2 étiquettes sur 1 planche').waitFor();
  assert.equal(await fe.getByLabel("Commencer à l'étiquette n°").inputValue(), '1');
  await fe.getByRole('button', { name: 'Fermer', exact: true }).last().click();
  ok('étiquettes : par foyer ou par membre, case de départ, position et texte postal, réglages gardés');

  // Annuaire avec photos, après une recherche
  await page.getByLabel('Rechercher un membre').fill('mart');
  await page.locator('tbody').getByRole('button', { name: 'PETIT Tom' }).waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Imprimer' }).click();
  await page.getByRole('menuitem', { name: 'Annuaire avec photos' }).click();
  await f.getByText('Annuaire des membres : Membres, recherche « mart »').waitFor({ state: 'attached' });
  assert.equal(await f.locator('.carte').count(), 1);
  assert.equal(await pdf('vues/membres-annuaire.pdf'), 1);
  ok('annuaire : recherche respectée, photo imprimée');

  // Liste vide
  await page.getByLabel('Rechercher un membre').fill('zzz');
  await page.getByText('Aucun résultat pour cette recherche').waitFor();
  await page.getByRole('button', { name: 'Exporter' }).click();
  await page.getByText('Aucune fiche dans cette liste').first().waitFor();
  ok('liste vide : rien exporté, avis affiché');

  await page.getByLabel('Rechercher un membre').fill('');
  await page.screenshot({ path: 'vues/membres-boutons.png' });
  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/impression-membres-echec.png', fullPage: true });
} finally {
  await nav.close();
}
