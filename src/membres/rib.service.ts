import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ChiffrementService } from '../chiffrement/chiffrement.service';
import { ibanValide } from '../parametres/parametres.regles';
import { PrismaService } from '../prisma/prisma.service';
import { RibDto } from './dto/rib.dto';
import { MembresService } from './membres.service';

export interface Rib {
  Banque: string;
  IBAN: string;
  BIC: string;
}

/** Un seul RIB par membre, entièrement chiffré en base (InfoBancaire.PK_UUID = clé du membre). */
@Injectable()
export class RibService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chiffrement: ChiffrementService,
    private readonly membres: MembresService,
  ) {}

  async lire(id: string): Promise<Rib> {
    const ligne = await this.prisma.infoBancaire.findUnique({
      where: { PK_UUID: id },
    });

    if (!ligne?.Infos) {
      throw new NotFoundException('Aucun RIB enregistré');
    }

    return JSON.parse(
      this.chiffrement.dechiffrer(Buffer.from(ligne.Infos).toString('utf8')),
    ) as Rib;
  }

  /** Remplace le RIB existant : la confirmation est demandée par l'interface. */
  async enregistrer(id: string, { Banque, IBAN, BIC }: RibDto): Promise<void> {
    await this.membres.exiger(id);

    if (!ibanValide(IBAN)) {
      throw new BadRequestException("L'IBAN est incorrect");
    }

    const rib: Rib = { Banque, IBAN, BIC };
    const Infos = Buffer.from(this.chiffrement.chiffrer(JSON.stringify(rib)));
    await this.prisma.infoBancaire.upsert({
      where: { PK_UUID: id },
      create: { PK_UUID: id, Infos },
      update: { Infos },
    });
  }

  async supprimer(id: string): Promise<void> {
    const { count } = await this.prisma.infoBancaire.deleteMany({
      where: { PK_UUID: id },
    });

    if (count === 0) {
      throw new NotFoundException('Aucun RIB enregistré');
    }
  }
}
