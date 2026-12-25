// Sauvegarde puis restauration complète par l'API (installation Docker d'essai, port 18080)
const b = 'http://localhost:18080/api';
const h = { 'Content-Type': 'application/json', Origin: 'http://localhost:18080', 'Sec-Fetch-Site': 'same-origin' };
const fiche = { Initiales: 'AD', Nom: 'Essai', Prenom: 'Anne', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' };
await fetch(b + '/premier-utilisateur', { ConditionsAcceptees: true, method: 'POST', headers: h, body: JSON.stringify(fiche) });
const r = await fetch(b + '/connexion', { method: 'POST', headers: h, body: JSON.stringify({ Initiales: 'AD', MotDePasse: 'Secret-essai-2026!' }) });
const c = { ...h, Cookie: r.headers.get('set-cookie').split(';')[0] };
const phrase = 'phrase secrète assez longue';
await fetch(b + '/parametres/sauvegardes/cle', { method: 'POST', headers: c, body: JSON.stringify({ Phrase: phrase, Confirmation: phrase }) });
const m = await fetch(b + '/parametres/sauvegardes/maintenant', { method: 'POST', headers: c });
console.log('maintenant', m.status, JSON.stringify(await m.json()).slice(0, 200));
const t = await fetch(b + '/parametres/sauvegardes/telechargement', { headers: c });
const octets = new Uint8Array(await t.arrayBuffer());
console.log('telechargement', t.status, octets.length, 'octets');
const fd = new FormData();
fd.append('fichier', new Blob([octets]), 'essai.sauvegarde');
const { 'Content-Type': _, ...sansType } = c;
const d = await fetch(b + '/parametres/sauvegardes/restauration/depot', { method: 'POST', headers: sansType, body: fd });
const { Nom } = await d.json();
console.log('depot', d.status, Nom);
const l = await fetch(b + '/parametres/sauvegardes/restauration', { method: 'POST', headers: c, body: JSON.stringify({ Nom, Phrase: phrase, Confirmation: 'REMPLACER' }) });
console.log('lancer', l.status, JSON.stringify(await l.json()).slice(0, 200));
for (let i = 0; i < 25; i++) {
  await new Promise((f) => setTimeout(f, 2000));
  const e = await fetch(b + '/parametres/sauvegardes/restauration', { headers: c }).catch((x) => ({ status: x.code }));
  const texte = e.text ? (await e.text()).slice(0, 200) : '';
  console.log('etat', e.status, texte);
  if (/Termin|Echec|Erreur|true/.test(texte) && !/EnCours":true/.test(texte)) break;
}
