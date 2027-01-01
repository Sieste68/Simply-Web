import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { nouvelUuid } from '../utilisateurs/utilisateurs.regles';
import { aujourdhui, normaliserTelephone } from './membres.regles';

/**
 * Conversion, au démarrage, des numéros d'outre-mer enregistrés comme en métropole (« 06 92 87 10 51 ») avant le
 * 01/01/2027 : ils prennent leur indicatif (« +262 692 87 10 51 »), comme une nouvelle saisie. Sans migration de la
 * base (les anciennes sauvegardes restent restaurables) ; une sauvegarde restaurée est convertie au démarrage suivant.
 * Sans effet ensuite : un numéro converti ne commence plus par 0.
 */
@Injectable()
export class ConversionTelephonesService implements OnApplicationBootstrap {
  private readonly journal = new Logger(ConversionTelephonesService.name);

  constructor(private readonly prisma: PrismaService) {}

  onApplicationBootstrap(): void {
    void this.convertir().catch((erreur: unknown) =>
      this.journal.error(
        `Conversion des téléphones d'outre-mer impossible : ${String(erreur)}`,
      ),
    );
  }

  /** Nombre de numéros convertis. */
  async convertir(): Promise<number> {
    const candidats = await this.prisma.contacts.findMany({
      where: { Nature: { startsWith: 'Tél' }, Coordonnee: { startsWith: '0' } },
      select: { PK_UUID: true, Coordonnee: true },
    });
    const conversions = candidats.flatMap(({ PK_UUID, Coordonnee }) => {
      const forme = normaliserTelephone(Coordonnee);
      return forme?.startsWith('+') ? [{ PK_UUID, Coordonnee: forme }] : [];
    });

    if (conversions.length === 0) {
      return 0;
    }

    const maintenant = new Date();
    await this.prisma.$transaction(async (tx) => {
      for (const { PK_UUID, Coordonnee } of conversions) {
        // Seulement si le numéro n'a pas changé entre-temps
        await tx.contacts.updateMany({
          where: {
            PK_UUID,
            Coordonnee: candidats.find((c) => c.PK_UUID === PK_UUID)
              ?.Coordonnee,
          },
          data: { Coordonnee },
        });
      }

      // Trace sans les numéros (données personnelles) : identifiants des contacts seulement
      await tx.xData.create({
        data: {
          PK_UUID: nouvelUuid(),
          XNom: 'Conversion téléphones outre-mer',
          XType: 'Membre',
          XDate: new Date(`${aujourdhui()}T00:00:00Z`),
          XHeure:
            maintenant.getHours() * 3600 +
            maintenant.getMinutes() * 60 +
            maintenant.getSeconds(),
          XEntier: conversions.length,
          XObjet: { Contacts: conversions.map((c) => c.PK_UUID) },
        },
      });
    });
    this.journal.log(
      `${conversions.length} numéro(s) d'outre-mer mis au format international (+262…, +590…)`,
    );
    return conversions.length;
  }
}
