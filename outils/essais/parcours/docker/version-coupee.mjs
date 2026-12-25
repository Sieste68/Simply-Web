const b = 'http://localhost:18080/api';
const r = await fetch(b + '/connexion', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:18080', 'Sec-Fetch-Site': 'same-origin' }, body: JSON.stringify({ Initiales: 'AD', MotDePasse: 'Secret-essai-2026!' }) });
const h = { Cookie: r.headers.get('set-cookie').split(';')[0] };
console.log(JSON.stringify(await (await fetch(b + '/version/nouvelle?forcer=oui', { headers: h })).json()));
