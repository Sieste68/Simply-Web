import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsString, Matches, MaxLength } from 'class-validator';
import { nettoyer } from '../../utilisateurs/utilisateurs.regles';
import { TYPES_ORGANISME } from '../organismes';

const Texte = (fonction = nettoyer) =>
  Transform(({ value }: { value: unknown }): unknown =>
    typeof value === 'string' ? fonction(value) : value,
  );

const DateFacultative = () =>
  Matches(/^$|^[12]\d{3}-\d{2}-\d{2}$/, {
    message: '$property doit être au format AAAA-MM-JJ',
  });

/** Toutes les zones sont obligatoires dans la requête, mais peuvent être vides. */
export class ModifierRecusFiscauxDto {
  /** RNA, ou n° au registre des associations en Alsace-Moselle. */
  @Texte((v) => v.replace(/\s/g, '').toUpperCase())
  @IsString()
  @MaxLength(30)
  @Matches(/^$|^[^W]|^W\d[\dAB]\d{7}$/, {
    message: 'Le numéro RNA est incorrect (W suivi de 9 caractères)',
  })
  NumeroRNA: string;

  @Texte()
  @IsString()
  @MaxLength(30)
  Pays: string;

  /** Objet de l'association, aussi explicite que possible. */
  @Texte()
  @IsString()
  @MaxLength(500)
  Objet: string;

  @IsIn(['', ...TYPES_ORGANISME.map((t) => t.Code)], {
    message: "Type d'organisme inconnu",
  })
  TypeOrganisme: string;

  @Texte()
  @IsString()
  @MaxLength(200)
  TypeAutre: string;

  @IsString()
  @DateFacultative()
  DateDecret: string;

  @IsString()
  @DateFacultative()
  DatePublication: string;

  @IsString()
  @DateFacultative()
  DateArrete: string;

  @IsString()
  @DateFacultative()
  DateAgrement: string;

  /** Particuliers, impôt sur le revenu. */
  @IsBoolean()
  Article200: boolean;

  /** Particuliers, impôt sur la fortune immobilière. */
  @IsBoolean()
  Article978: boolean;

  /** Entreprises. */
  @IsBoolean()
  Article238: boolean;

  @Texte()
  @IsString()
  @MaxLength(100)
  SignataireNom: string;

  @Texte()
  @IsString()
  @MaxLength(100)
  SignataireQualite: string;

  /** L'association certifie avoir droit aux reçus fiscaux. */
  @IsBoolean()
  DroitConfirme: boolean;
}
