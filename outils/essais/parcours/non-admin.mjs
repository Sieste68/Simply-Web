// Inventaire : ce qui reste actionnable dans Paramètres pour un utilisateur non administrateur.
import { chromium } from 'playwright';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const connecter = async (i, mdp) => {
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill(i);
  await page.getByLabel('Mot de passe').fill(mdp);
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
};
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await connecter('AD', 'Secret-essai-2026!');
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }
  await api('PUT', '/parametres/recus-fiscaux', { Pays: 'France', Objet: 'Yoga', TypeOrganisme: 'loi1901', TypeAutre: '', DateDecret: '', DatePublication: '', DateArrete: '', DateAgrement: '', Article200: true, Article978: false, Article238: true, SignataireNom: '', SignataireQualite: '', DroitConfirme: false });
  await api('POST', '/utilisateurs', { Initiales: 'US', Nom: 'Simple', Prenom: 'Ugo', Email: 'u@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!', Administrateur: false });
  await api('POST', '/deconnexion');
  await connecter('US', 'Secret-essai-2026!');
  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Association' }).waitFor();
  const onglets = await page.getByRole('tab').allInnerTexts();
  console.log('onglets :', onglets.map((o) => o.trim()).join(' | '));
  for (const [i, brut] of onglets.entries()) {
    const nom = brut.trim();
    await page.getByRole('tab').nth(i).click();
    await page.waitForTimeout(900);
    const actifs = await page.locator('[role=tabpanel]:visible').first().evaluate((p) => {
      const vus = [];
      for (const el of p.querySelectorAll('button, input, textarea, [role=switch], [role=combobox], .ant-upload input, a[href]')) {
        const r = el.getBoundingClientRect();
        if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[disabled], .ant-upload-disabled, .ant-select-disabled') || r.width === 0) continue;
        if (el.type === 'hidden' || el.type === 'file' && el.closest('.ant-upload-disabled')) continue;
        const lib = (el.innerText || el.getAttribute('aria-label') || el.placeholder || el.id || el.name || el.type || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 50);
        vus.push(`${el.tagName.toLowerCase()}${el.type ? ':' + el.type : ''} « ${lib} »`);
      }
      return vus;
    });
    await page.screenshot({ path: `vues/non-admin-${i}.png` });
    console.log(`== ${nom} : ${actifs.length}`);
    for (const a of actifs) console.log('   ' + a);
  }
} finally { await nav.close(); }
