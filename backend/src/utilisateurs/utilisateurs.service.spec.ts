import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UtilisateursService } from './utilisateurs.service';

jest.mock('argon2', () => ({
  hash: jest.fn(async (mdp: string) => `hash:${mdp}`),
  verify: jest.fn(async (hash: string, mdp: string) => hash === `hash:${mdp}`),
}));

function prismaSimule() {
  const prisma = {
    $executeRaw: jest.fn(),
    $transaction: jest.fn(),
    xSessions: { deleteMany: jest.fn() },
    xCodes: { deleteMany: jest.fn() },
    xData: { deleteMany: jest.fn() },
    xUtilisateurs: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(async ({ data }) => data),
      update: jest.fn(async ({ data }) => data),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };
  // Transaction simulée : fonction appelée avec le même client, ou liste d'opérations
  prisma.$transaction.mockImplementation(async (travail: unknown) =>
    typeof travail === 'function'
      ? travail(prisma)
      : Promise.all(travail as []),
  );
  return prisma;
}

describe('UtilisateursService', () => {
  let prisma: ReturnType<typeof prismaSimule>;
  let service: UtilisateursService;

  const creation = {
    Initiales: 'JD',
    Nom: 'dupont',
    Prenom: 'jean-pierre',
    Email: 'jd@exemple.fr',
    MotDePasse: 'secret',
    Confirmation: 'secret',
  };

  beforeEach(() => {
    prisma = prismaSimule();
    service = new UtilisateursService(prisma as unknown as PrismaService);
  });

  it('crée un utilisateur normalisé avec mot de passe haché', async () => {
    prisma.xUtilisateurs.findFirst.mockResolvedValue(null);
    await service.creer({ ...creation });
    const data = prisma.xUtilisateurs.create.mock.calls[0][0].data;
    expect(data.Nom).toBe('DUPONT');
    expect(data.Prenom).toBe('Jean-Pierre');
    expect(data.Passoire).toBe('hash:secret');
    expect(data.PK_UUID).toMatch(/^[0-9A-F]{32}$/);
  });

  it('ne renvoie jamais le hash du mot de passe', async () => {
    prisma.xUtilisateurs.findFirst.mockResolvedValue(null);
    await service.creer({ ...creation });
    const select = prisma.xUtilisateurs.create.mock.calls[0][0].select;
    expect(select.Passoire).toBeUndefined();
  });

  it('refuse une confirmation différente', async () => {
    await expect(
      service.creer({ ...creation, Confirmation: 'autre' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuse des initiales déjà utilisées', async () => {
    prisma.xUtilisateurs.findFirst.mockResolvedValue({ PK_UUID: 'X' });
    await expect(service.creer({ ...creation })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('refuse un anniversaire impossible', async () => {
    await expect(
      service.creer({ ...creation, Anniversaire: '3102' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('renvoie 404 pour un utilisateur inconnu', async () => {
    prisma.xUtilisateurs.findUnique.mockResolvedValue(null);
    await expect(service.lire('INCONNU')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('refuse de supprimer le dernier utilisateur', async () => {
    prisma.xUtilisateurs.findUnique.mockResolvedValue({ PK_UUID: 'A' });
    prisma.xUtilisateurs.count.mockResolvedValue(1);
    await expect(service.supprimer('A', 'B')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(prisma.xUtilisateurs.delete).not.toHaveBeenCalled();
  });

  it('supprime un utilisateur quand il en reste d’autres', async () => {
    prisma.xUtilisateurs.findUnique.mockResolvedValue({ PK_UUID: 'A' });
    prisma.xUtilisateurs.count.mockResolvedValue(2);
    await service.supprimer('A', 'B');
    expect(prisma.xUtilisateurs.delete).toHaveBeenCalledWith({
      where: { PK_UUID: 'A' },
    });
    // Préférences de listes effacées avec l'utilisateur
    expect(prisma.xData.deleteMany).toHaveBeenCalledWith({
      where: { XNom: 'Préférences de listes A', XType: 'Préférences' },
    });
  });

  it("refuse de supprimer l'utilisateur connecté", async () => {
    prisma.xUtilisateurs.findUnique.mockResolvedValue({ PK_UUID: 'A' });
    prisma.xUtilisateurs.count.mockResolvedValue(2);
    await expect(service.supprimer('A', 'A')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(prisma.xUtilisateurs.delete).not.toHaveBeenCalled();
  });

  it('crée le premier utilisateur quand la base est vide', async () => {
    prisma.xUtilisateurs.count.mockResolvedValue(0);
    await service.creerPremier({ ...creation });
    expect(prisma.xUtilisateurs.create).toHaveBeenCalledTimes(1);
  });

  it('refuse le premier utilisateur dès qu’il en existe un', async () => {
    prisma.xUtilisateurs.count.mockResolvedValue(1);
    await expect(service.creerPremier({ ...creation })).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(prisma.xUtilisateurs.create).not.toHaveBeenCalled();
  });

  it('vérifie les identifiants sans renvoyer le hash', async () => {
    prisma.xUtilisateurs.findFirst.mockResolvedValue({
      PK_UUID: 'A',
      Passoire: 'hash:secret',
    });
    expect(await service.verifierIdentifiants('JD', 'secret')).toEqual({
      PK_UUID: 'A',
    });
    expect(await service.verifierIdentifiants('JD', 'faux')).toBeNull();
  });

  it('refuse la connexion sans utilisateur ou sans mot de passe enregistré', async () => {
    prisma.xUtilisateurs.findFirst.mockResolvedValue(null);
    expect(await service.verifierIdentifiants('XX', 'secret')).toBeNull();
    prisma.xUtilisateurs.findFirst.mockResolvedValue({
      PK_UUID: 'A',
      Passoire: '',
    });
    expect(await service.verifierIdentifiants('JD', '')).toBeNull();
  });
});
