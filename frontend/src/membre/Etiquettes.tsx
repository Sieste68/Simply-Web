import {
  Alert,
  Button,
  Checkbox,
  Flex,
  Form,
  InputNumber,
  Modal,
  Select,
  Typography,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { messageErreur } from '../api';
import { ICONES } from '../icones';
import { echapper, imprimerHtml } from '../impression';
import type { MembreDetail } from '../types';
import { lireDetails } from './sortiesMembres';

/** Planche A4 : étiquettes en grille, cotes en millimètres. */
export interface FormatPlanche {
  cle: string;
  nom: string;
  colonnes: number;
  lignes: number;
  largeur: number;
  hauteur: number;
  /** Marges de la planche jusqu'à la première étiquette. */
  haut: number;
  gauche: number;
  /** Espace entre deux étiquettes. */
  ecartX: number;
  ecartY: number;
}

/** Formats courants (cotes publiées par les fabricants ; un essai sur papier ordinaire reste conseillé). */
export const FORMATS: FormatPlanche[] = [
  {
    cle: '3x8-70x37',
    nom: '24 étiquettes 70 × 37 mm (3 × 8, sans marge ; Avery 3474)',
    colonnes: 3,
    lignes: 8,
    largeur: 70,
    hauteur: 37,
    haut: 0.5,
    gauche: 0,
    ecartX: 0,
    ecartY: 0,
  },
  {
    cle: '3x8-70x36',
    nom: '24 étiquettes 70 × 36 mm (3 × 8 ; Avery 3475)',
    colonnes: 3,
    lignes: 8,
    largeur: 70,
    hauteur: 36,
    haut: 4.5,
    gauche: 0,
    ecartX: 0,
    ecartY: 0,
  },
  {
    cle: '3x7-63x38',
    nom: '21 étiquettes 63,5 × 38,1 mm (3 × 7 ; Avery L7160)',
    colonnes: 3,
    lignes: 7,
    largeur: 63.5,
    hauteur: 38.1,
    haut: 15.15,
    gauche: 7.25,
    ecartX: 2.5,
    ecartY: 0,
  },
  {
    cle: '2x7-99x38',
    nom: '14 étiquettes 99,1 × 38,1 mm (2 × 7 ; Avery L7163)',
    colonnes: 2,
    lignes: 7,
    largeur: 99.1,
    hauteur: 38.1,
    haut: 15.15,
    gauche: 4.65,
    ecartX: 2.5,
    ecartY: 0,
  },
];

export interface OptionsPlanche {
  format: FormatPlanche;
  /** Position de la première étiquette à utiliser (1 = en haut à gauche), pour finir une planche entamée. */
  depart: number;
  /** Décalage de toute l'impression, pour corriger une imprimante (mm, positif : vers le bas et la droite). */
  decalageHaut: number;
  decalageGauche: number;
}

export interface Etiquette {
  nom: string;
  lignes: string[];
}

/** Nom tel qu'écrit sur une enveloppe : civilité, prénom, NOM ; dénomination pour une entreprise. */
export function nomPostal(m: MembreDetail): string {
  if (m.Entreprise && !m.Prenom) {
    return m.Entreprise;
  }

  const personne = [m.Civilite ? 'M.' : 'Mme', m.Prenom, m.Nom]
    .filter(Boolean)
    .join(' ');
  return m.Entreprise ? `${m.Entreprise}\n${personne}` : personne;
}

/**
 * Étiquettes de la liste, dans son ordre : membres sans adresse écartés (comptés) ; « par foyer » : une seule
 * étiquette pour les membres facturés à un même membre, à son nom (ils partagent son adresse).
 */
export function etiquettes(
  membres: MembreDetail[],
  parFoyer: boolean,
): { Etiquettes: Etiquette[]; SansAdresse: number } {
  const parNom = new Map(membres.map((m) => [m.NomComplet, m]));
  const vus = new Set<string>();
  const Etiquettes: Etiquette[] = [];
  let SansAdresse = 0;

  for (const m of membres) {
    const a = m.Adresse;

    if (!a || !(a.Adresse1 || a.Adresse2) || !(a.CP || a.Ville)) {
      SansAdresse++;
      continue;
    }

    const lignes = [
      a.Adresse1,
      a.Adresse2,
      // Norme postale : localité en majuscules
      `${a.CP} ${a.Ville}`.trim().toUpperCase(),
      a.Pays.toUpperCase() === 'FRANCE' ? '' : a.Pays.toUpperCase(),
    ].filter(Boolean);

    if (!parFoyer) {
      Etiquettes.push({ nom: nomPostal(m), lignes });
      continue;
    }

    const tete = m.FactureA ?? m.NomComplet;
    const cle = `${tete}\n${lignes.join('\n')}`;

    if (vus.has(cle)) {
      continue;
    }

    vus.add(cle);
    const payeur = parNom.get(tete);
    Etiquettes.push({ nom: payeur ? nomPostal(payeur) : tete, lignes });
  }

  return { Etiquettes, SansAdresse };
}

/** Page HTML des planches, cotes en millimètres ; positions avant `depart` laissées vides. */
export function pagePlanches(
  liste: Etiquette[],
  { format: f, depart, decalageHaut, decalageGauche }: OptionsPlanche,
): string {
  const parPage = f.colonnes * f.lignes;
  const cases: (Etiquette | null)[] = [
    ...Array<null>(Math.min(Math.max(depart, 1), parPage) - 1).fill(null),
    ...liste,
  ];
  const pages: string[] = [];

  for (let debut = 0; debut < cases.length; debut += parPage) {
    const contenu = cases
      .slice(debut, debut + parPage)
      .map((e, i) => {
        if (!e) {
          return '';
        }

        const x =
          f.gauche + decalageGauche + (i % f.colonnes) * (f.largeur + f.ecartX);
        const y =
          f.haut +
          decalageHaut +
          Math.floor(i / f.colonnes) * (f.hauteur + f.ecartY);
        const texte = [...e.nom.split('\n'), ...e.lignes]
          .map((l) => `<div>${echapper(l)}</div>`)
          .join('');
        return `<div class="etiquette" style="left:${x}mm;top:${y}mm">${texte}</div>`;
      })
      .join('');
    pages.push(`<div class="planche">${contenu}</div>`);
  }

  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<title>Étiquettes</title>
<style>
  @page { size: A4; margin: 0; }
  body { margin: 0; font-family: system-ui, sans-serif; color: #000; }
  .planche { position: relative; width: 210mm; height: 297mm; overflow: hidden; break-after: page; }
  .planche:last-child { break-after: auto; }
  .etiquette { position: absolute; box-sizing: border-box; width: ${f.largeur}mm; height: ${f.hauteur}mm;
    padding: 3mm 5mm; display: flex; flex-direction: column; justify-content: center;
    font-size: 10pt; line-height: 1.25; overflow: hidden; }
  .etiquette div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .etiquette div:first-child { font-weight: 600; }
</style></head><body>${pages.join('')}</body></html>`;
}

const MEMOIRE = 'simplyasso-etiquettes';

interface Saisie {
  Format: string;
  Depart: number;
  ParFoyer: boolean;
  DecalageHaut: number;
  DecalageGauche: number;
}

/** Réglages de la dernière impression, gardés par le navigateur (propres à l'imprimante du poste). */
function memoire(): Saisie {
  const defaut: Saisie = {
    Format: FORMATS[0].cle,
    Depart: 1,
    ParFoyer: true,
    DecalageHaut: 0,
    DecalageGauche: 0,
  };

  try {
    const lu = JSON.parse(
      localStorage.getItem(MEMOIRE) ?? '{}',
    ) as Partial<Saisie>;
    return {
      ...defaut,
      ...lu,
      Format: FORMATS.some((f) => f.cle === lu.Format)
        ? lu.Format!
        : defaut.Format,
      Depart: 1,
    };
  } catch {
    return defaut;
  }
}

/** Planches d'étiquettes d'adresses de la liste affichée (absent de 4D). */
export function FenetreEtiquettes({
  selection,
  description,
  surFermeture,
}: {
  selection: Record<string, string>;
  description: string;
  surFermeture: () => void;
}) {
  const [form] = Form.useForm<Saisie>();
  const [membres, setMembres] = useState<MembreDetail[]>();
  const [erreur, setErreur] = useState<string>();
  const initiales = useMemo(memoire, []);
  const saisie = Form.useWatch([], form) as Saisie | undefined;
  const format =
    FORMATS.find((f) => f.cle === (saisie?.Format ?? initiales.Format)) ??
    FORMATS[0];
  const parPage = format.colonnes * format.lignes;

  // Relue seulement si la liste affichée change (l'objet est refait à chaque rendu)
  const requete = new URLSearchParams(selection).toString();
  useEffect(() => {
    lireDetails(Object.fromEntries(new URLSearchParams(requete)))
      .then(setMembres)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, [requete]);

  const calcul = membres && etiquettes(membres, saisie?.ParFoyer ?? true);
  const depart = Math.min(Math.max(saisie?.Depart ?? 1, 1), parPage);
  const planches = calcul
    ? Math.ceil((calcul.Etiquettes.length + depart - 1) / parPage)
    : 0;

  const lancer = (s: Saisie) => {
    if (!calcul) {
      return;
    }

    localStorage.setItem(MEMOIRE, JSON.stringify(s));
    imprimerHtml(
      pagePlanches(calcul.Etiquettes, {
        format,
        depart,
        decalageHaut: s.DecalageHaut ?? 0,
        decalageGauche: s.DecalageGauche ?? 0,
      }),
    );
  };

  return (
    <Modal
      open
      title="Étiquettes d'adresses"
      width={600}
      onCancel={surFermeture}
      footer={
        <Flex gap={8} justify="end">
          <Button onClick={surFermeture}>Fermer</Button>
          <Button
            type="primary"
            icon={ICONES.imprimer}
            disabled={!calcul?.Etiquettes.length}
            onClick={() => form.submit()}
          >
            Imprimer
          </Button>
        </Flex>
      }
    >
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 12 }}
        />
      )}
      <Typography.Paragraph type="secondary">
        Liste affichée : {description}. Imprimez à <strong>100 %</strong> (sans
        « ajuster à la page »), et faites un premier essai sur papier ordinaire
        en le posant sur une planche.
      </Typography.Paragraph>
      <Form<Saisie>
        form={form}
        layout="vertical"
        initialValues={initiales}
        onFinish={lancer}
      >
        <Form.Item name="Format" label="Planche">
          <Select
            options={FORMATS.map((f) => ({ value: f.cle, label: f.nom }))}
          />
        </Form.Item>
        <Flex gap={16} wrap>
          <Form.Item
            name="Depart"
            label="Commencer à l'étiquette n°"
            extra={`Planche entamée : 1 à ${parPage}, de gauche à droite.`}
          >
            <InputNumber min={1} max={parPage} precision={0} />
          </Form.Item>
          <Form.Item
            name="DecalageHaut"
            label="Décalage vers le bas (mm)"
            extra="Négatif : vers le haut."
          >
            <InputNumber min={-20} max={20} step={0.5} decimalSeparator="," />
          </Form.Item>
          <Form.Item
            name="DecalageGauche"
            label="Décalage vers la droite (mm)"
            extra="Négatif : vers la gauche."
          >
            <InputNumber min={-20} max={20} step={0.5} decimalSeparator="," />
          </Form.Item>
        </Flex>
        <Form.Item name="ParFoyer" valuePropName="checked">
          <Checkbox>
            Une seule étiquette par foyer (membres facturés à un même membre, à
            son nom)
          </Checkbox>
        </Form.Item>
      </Form>
      {calcul ? (
        <Typography.Paragraph role="status">
          {calcul.Etiquettes.length} étiquette
          {calcul.Etiquettes.length > 1 ? 's' : ''} sur {planches} planche
          {planches > 1 ? 's' : ''}
          {calcul.SansAdresse > 0 &&
            ` ; ${calcul.SansAdresse} membre${calcul.SansAdresse > 1 ? 's' : ''} sans adresse, écarté${calcul.SansAdresse > 1 ? 's' : ''}`}
          .
        </Typography.Paragraph>
      ) : (
        !erreur && (
          <Typography.Paragraph>Lecture de la liste…</Typography.Paragraph>
        )
      )}
    </Modal>
  );
}
