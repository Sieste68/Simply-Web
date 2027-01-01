import { VerrousService } from './verrous.service';
import type { PrismaService } from '../prisma/prisma.service';

interface Ligne {
  Cle: string;
  Onglet: string;
  Initiales: string;
  Nom: string;
  Depuis: Date;
  Signal: Date;
}

/** Table des verrous en mémoire ; `avantRenouvellement` s'exécute au premier renouvellement. */
function fausseBase(avantRenouvellement?: (lignes: Ligne[]) => void) {
  let lignes: Ligne[] = [];
  let premier = true;
  const prisma = {
    xVerrous: {
      deleteMany: ({
        where,
      }: {
        where: { Cle: string; Onglet?: string; Signal?: { lt: Date } };
      }) => {
        lignes = lignes.filter(
          (l) =>
            !(
              l.Cle === where.Cle &&
              (where.Onglet === undefined || l.Onglet === where.Onglet) &&
              (where.Signal === undefined || l.Signal < where.Signal.lt)
            ),
        );
        return Promise.resolve();
      },
      createMany: ({ data }: { data: Ligne[] }) => {
        for (const d of data)
          if (!lignes.some((l) => l.Cle === d.Cle)) lignes.push({ ...d });
        return Promise.resolve();
      },
      updateMany: ({
        where,
        data,
      }: {
        where: { Cle: string; Onglet: string };
        data: { Signal: Date };
      }) => {
        if (premier && avantRenouvellement) avantRenouvellement(lignes);
        premier = false;
        const visees = lignes.filter(
          (l) => l.Cle === where.Cle && l.Onglet === where.Onglet,
        );
        for (const l of visees) l.Signal = data.Signal;
        return Promise.resolve({ count: visees.length });
      },
      findUnique: ({ where }: { where: { Cle: string } }) =>
        Promise.resolve(lignes.find((l) => l.Cle === where.Cle) ?? null),
    },
  };
  return {
    service: new VerrousService(prisma as unknown as PrismaService),
    lignes: () => lignes,
  };
}

const anne = {
  PK_UUID: 'U1',
  Initiales: 'AD',
  Prenom: 'Anne',
  Nom: 'ADMIN',
};

describe('VerrousService.prendre', () => {
  it('reprend la fiche rouverte aussitôt, même si la libération de la fermeture passe entre-temps', async () => {
    // La libération de l'ancienne fenêtre efface la ligne juste avant le premier renouvellement
    const { service, lignes } = fausseBase((l) => l.splice(0));
    // Ancienne fenêtre de la fiche : la ligne existe encore à la réouverture
    await service['prisma'].xVerrous.createMany({
      data: [
        {
          Cle: 'Bureau:M1',
          Onglet: 'O1',
          Initiales: 'AD',
          Nom: 'Anne ADMIN',
          Depuis: new Date(),
          Signal: new Date(),
        },
      ],
    } as never);
    const etat = await service.prendre('Bureau', 'M1', 'O1', anne);
    expect(etat).toEqual({ Libre: true, Par: null });
    expect(lignes()).toHaveLength(1);
  });

  it('dit qui tient la fiche quand un autre onglet la garde', async () => {
    const { service } = fausseBase();
    await service.prendre('Bureau', 'M1', 'O1', anne);
    const etat = await service.prendre('Bureau', 'M1', 'O2', anne);
    expect(etat.Libre).toBe(false);
    expect(etat.Par).toMatchObject({ Initiales: 'AD', Nom: 'Anne ADMIN' });
  });
});
