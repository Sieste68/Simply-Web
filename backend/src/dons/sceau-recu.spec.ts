import { jsonStable, scellerRecu } from './sceau-recu';

const recu = {
  PK_UUID: 'A'.repeat(32),
  Numero: '2026-00001',
  Rang: 1,
  Entreprise: false,
  DateEmission: '2026-12-21',
  Montant: 5000,
  Contenu: { b: 1, a: [{ d: 2, c: 'x' }] },
};

describe('sceau des reçus fiscaux', () => {
  it("ne dépend pas de l'ordre des clés", () => {
    expect(jsonStable({ b: 1, a: { d: 2, c: 3 } })).toBe(
      '{"a":{"c":3,"d":2},"b":1}',
    );
    const pdf = Buffer.from('pdf');
    expect(
      scellerRecu(
        { ...recu, Contenu: { a: [{ c: 'x', d: 2 }], b: 1 } },
        pdf,
        '',
      ),
    ).toBe(scellerRecu(recu, pdf, ''));
  });

  it('change avec le contenu, le PDF et le sceau précédent', () => {
    const pdf = Buffer.from('pdf');
    const base = scellerRecu(recu, pdf, '');
    expect(base).toMatch(/^v1:[0-9a-f]{64}$/);
    expect(scellerRecu({ ...recu, Montant: 5001 }, pdf, '')).not.toBe(base);
    expect(scellerRecu(recu, Buffer.from('autre'), '')).not.toBe(base);
    expect(scellerRecu(recu, pdf, 'v1:x')).not.toBe(base);
  });
});
