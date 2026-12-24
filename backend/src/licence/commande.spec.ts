import { messageCommande, preparerCommande } from './commande';
import { TARIF_INTEGRE } from './editeur';

const ASSOCIATION = {
  Nom: 'Les Amis du Moulin',
  Adresse: ['1 rue du Moulin', '69001 Lyon'],
  Email: 'contact@amis-du-moulin.fr',
  RNA: 'W691234567',
  SIREN: '',
};

describe('Commande de licence', () => {
  it('reprend la lettre de 4D : tarif, série, nom et identifiant', () => {
    const commande = preparerCommande(ASSOCIATION, '0.5.0', 0, TARIF_INTEGRE);

    expect(commande.Manques).toEqual([]);
    expect(commande.Objet).toBe(
      "Commande d'une licence Simply Asso Web : Les Amis du Moulin",
    );
    expect(commande.Texte).toContain('250 € TTC (deux cent cinquante euros)');
    expect(commande.Texte).toContain('de la série 0.x de Simply Asso Web');
    expect(commande.Texte).toContain(
      "Identifiant de l'association : RNA W691234567",
    );
    expect(commande.Texte).not.toMatch(/Mac|Windows/);
  });

  it('prend le tarif donné, centimes compris', () => {
    const commande = preparerCommande(ASSOCIATION, '0.5.0', 0, {
      montant: 249.5,
      lettres: 'deux cent quarante-neuf euros et cinquante centimes',
      date: '2027-01-01',
    });

    expect(commande.Editeur.Tarif).toBe(249.5);
    expect(commande.Texte).toContain(
      '249,50 € TTC (deux cent quarante-neuf euros et cinquante centimes)',
    );
  });

  it('signale ce qui manque pour émettre la licence', () => {
    const commande = preparerCommande(
      { ...ASSOCIATION, Nom: ' ', RNA: '' },
      '0.5.0',
      0,
      TARIF_INTEGRE,
    );

    expect(commande.Manques).toHaveLength(2);
    expect(commande.Texte).toContain("Identifiant de l'association : …");
  });

  it('compose le message : coordonnées, évolutions, information', () => {
    const commande = preparerCommande(
      { ...ASSOCIATION, SIREN: '732829320' },
      '0.5.0',
      0,
      TARIF_INTEGRE,
    );
    const avec = messageCommande(commande, '  Export comptable  ', true);

    expect(
      avec.startsWith(
        'Les Amis du Moulin\n1 rue du Moulin\n69001 Lyon\nCourriel : contact@amis-du-moulin.fr\n\nMadame',
      ),
    ).toBe(true);
    expect(avec).toContain('RNA W691234567, SIREN 732829320');
    expect(avec).toContain('Évolutions souhaitées :\nExport comptable');
    expect(avec).toContain('par courriel : oui.');

    const sans = messageCommande(
      preparerCommande(
        { ...ASSOCIATION, Email: '' },
        '0.5.0',
        0,
        TARIF_INTEGRE,
      ),
      '',
      false,
    );
    expect(sans).not.toContain('Courriel :');
    expect(sans).toContain('Évolutions souhaitées : aucune pour le moment.');
    expect(sans).toContain('par courriel : non.');
  });
});
