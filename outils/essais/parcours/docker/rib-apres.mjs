const b = 'http://localhost:18080/api';
const r = await fetch(b + '/connexion', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:18080', 'Sec-Fetch-Site': 'same-origin' }, body: JSON.stringify({ Initiales: 'JD', MotDePasse: 'Secret-source-2026!' }) });
const cookie = r.headers.get('set-cookie').split(';')[0];
const h = { Cookie: cookie };
const [m] = await (await fetch(b + '/membres?filtre=tous', { headers: h })).json();
const rib = await (await fetch(`${b}/membres/${m.PK_UUID}/rib`, { headers: h })).json();
console.log('apres_redemarrage connexion=' + r.status, 'rib_lisible=' + (rib.IBAN?.replace(/\s/g, '') === 'FR7630006000011234567890189'));
