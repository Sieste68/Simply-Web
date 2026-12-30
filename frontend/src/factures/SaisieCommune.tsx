import {
  Alert,
  App,
  Button,
  Col,
  Descriptions,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Typography,
  type FormInstance,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { formaterTaux } from '../taux';
import type { FicheFacture, Lien, MembreListe, TotauxFacture } from '../types';
import type { LigneSaisie } from './LignesFacture';
import { STATUT_EMISE } from './statuts';

/** Ce qu'une facture et un devis ont en commun à l'écran. */
export type Fiche = Pick<
  FicheFacture,
  | 'NomClient'
  | 'DateEmission'
  | 'Statut'
  | 'HT'
  | 'TVA'
  | 'TTC'
  | 'Remise'
  | 'RemiseCalculee'
  | 'Remarque'
  | 'Client'
  | 'Lignes'
  | 'Totaux'
>;

/** Saisie commune aux factures et aux devis. */
export interface SaisieCommune {
  MembreUUID?: string;
  Lignes: LigneSaisie[];
  /** Remise en % ou en euros, selon `UniteRemise`. */
  ValeurRemise: number | null;
  UniteRemise: '%' | '€';
  Remarque: string;
}

export function valeurs(fiche?: Fiche, client?: Lien): SaisieCommune {
  const enEuros = fiche && !fiche.Remise && fiche.RemiseCalculee > 0;
  return {
    MembreUUID: client?.PK_UUID,
    Lignes: (fiche?.Lignes ?? []).map(
      ({ PK_UUID: _, TauxTVA, MotifTVA, ...ligne }) => ({
        ...ligne,
        TVA: { TauxTVA, MotifTVA },
      }),
    ),
    ValeurRemise: enEuros ? fiche.RemiseCalculee : (fiche?.Remise ?? 0),
    UniteRemise: enEuros ? '€' : '%',
    Remarque: fiche?.Remarque ?? '',
  };
}

/** Partie de la saisie qui fixe les totaux, au format du serveur. */
export function pourCalcul({
  Lignes,
  ValeurRemise,
  UniteRemise,
}: SaisieCommune) {
  const remise = ValeurRemise ?? 0;
  return {
    Lignes: Lignes.map(({ TVA: tva, ...ligne }) => ({ ...ligne, ...tva })),
    Remise: UniteRemise === '%' ? remise : 0,
    RemiseCalculee: UniteRemise === '€' ? remise : 0,
  };
}

type Action = 'brouillon' | 'pdf' | 'emission';

/** Actions sur un brouillon : une seule à la fois ; son erreur s'affiche au-dessus des boutons. */
export function useActions<S extends SaisieCommune>(form: FormInstance<S>) {
  const { message } = App.useApp();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState<Action>();

  const executer = async (action: Action, fonction: () => Promise<void>) => {
    setEnvoi(action);
    setErreur(undefined);

    try {
      await fonction();
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(undefined);
    }
  };

  /** Saisie contrôlée, ou undefined si une zone est à corriger (signalée à l'écran). */
  const lireSaisie = () =>
    form.validateFields().catch(() => {
      setErreur('Corrigez les zones signalées en rouge');
      return undefined;
    });

  /** Enregistre toujours avant d'afficher : la TVA suit ainsi le régime actuel. */
  const apercu = async (
    enregistrer: (
      saisie: S,
    ) => Promise<{ chemin: string; ensuite: () => void }>,
  ) => {
    // Onglet ouvert pendant le clic : ouvert plus tard, le navigateur le bloquerait
    const onglet = window.open('', '_blank');
    await executer('pdf', async () => {
      try {
        const saisie = await lireSaisie();
        if (!saisie) {
          onglet?.close();
          return;
        }

        const { chemin, ensuite } = await enregistrer(saisie);
        if (onglet) onglet.location.href = chemin;
        else message.warning("Le navigateur a bloqué l'ouverture du PDF");
        ensuite();
      } catch (e) {
        onglet?.close();
        throw e;
      }
    });
  };

  return { erreur, envoi, executer, lireSaisie, apercu };
}

/** Erreur de la dernière action, et boutons d'un brouillon. */
export function Actions({
  erreur,
  envoi,
  apercu,
  emettre,
  texte,
}: {
  erreur?: string;
  envoi?: Action;
  apercu: () => void;
  /** Absent : document émis, plus aucun bouton. */
  emettre?: () => void;
  /** Bouton d'émission. */
  texte: string;
}) {
  const etat = (action: Action) => ({
    loading: envoi === action,
    disabled: envoi && envoi !== action,
  });

  return (
    <>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16, whiteSpace: 'pre-line' }}
        />
      )}
      {emettre && (
        <Flex gap={8} wrap>
          <Button
            type="primary"
            htmlType="submit"
            icon={ICONES.enregistrer}
            {...etat('brouillon')}
          >
            Enregistrer le brouillon
          </Button>
          <Button icon={ICONES.pdf} onClick={apercu} {...etat('pdf')}>
            Aperçu PDF
          </Button>
          <Button icon={ICONES.emettre} onClick={emettre} {...etat('emission')}>
            {texte}
          </Button>
        </Flex>
      )}
    </>
  );
}

/** Remise et remarque à gauche, totaux à droite. */
export function RemiseEtTotaux({
  fiche,
  remarque,
}: {
  /** Document émis : ses totaux enregistrés. */
  fiche?: Fiche;
  /** Aide sous la remarque. */
  remarque: string;
}) {
  const form = Form.useFormInstance<SaisieCommune>();
  const unite = Form.useWatch('UniteRemise', form);

  return (
    <Row gutter={24}>
      <Col xs={24} md={12}>
        <Flex gap={8}>
          <Form.Item
            name="ValeurRemise"
            label="Remise HT"
            style={{ flex: 1, maxWidth: 180 }}
          >
            <InputNumber<number>
              min={0}
              max={unite === '€' ? 9_999_999 : 100}
              precision={2}
              decimalSeparator=","
              controls={false}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item name="UniteRemise" label="Unité" style={{ width: 80 }}>
            <Select
              options={[
                { value: '%', label: '%' },
                { value: '€', label: '€' },
              ]}
            />
          </Form.Item>
        </Flex>
        <Form.Item name="Remarque" label="Remarque" extra={remarque}>
          <Input.TextArea
            autoSize={{ minRows: 2, maxRows: 8 }}
            maxLength={1000}
          />
        </Form.Item>
      </Col>
      <Col xs={24} md={12}>
        <Totaux fiche={fiche} />
      </Col>
    </Row>
  );
}

/** Client d'un document enregistré, avec ce qui lui manque pour l'émission. */
export function Client({
  fiche,
  manques,
  avant,
}: {
  fiche: Fiche;
  manques: (string | false)[];
  /** « d'émettre la facture ». */
  avant: string;
}) {
  const { Adresse, Email, SIREN } = fiche.Client;

  // Émis : la fiche du client a pu changer depuis, seul le PDF fait foi
  if (fiche.Statut >= STATUT_EMISE) {
    return (
      <Descriptions
        size="small"
        column={{ xs: 1, md: 2 }}
        style={{ marginBottom: 16 }}
        items={[
          {
            key: 'client',
            label: 'Client',
            children: fiche.NomClient || 'Client supprimé (nom dans le PDF)',
          },
          {
            key: 'date',
            label: "Date d'émission",
            children: dateFr(fiche.DateEmission),
          },
        ]}
      />
    );
  }

  const absents = manques.filter(Boolean);

  return (
    <>
      <Descriptions
        size="small"
        column={{ xs: 1, md: 2 }}
        style={{ marginBottom: 16 }}
        items={[
          {
            key: 'client',
            label: 'Client',
            children: fiche.NomClient,
          },
          { key: 'email', label: 'E-mail', children: Email ?? '-' },
          {
            key: 'adresse',
            label: 'Adresse',
            children: Adresse
              ? [
                  Adresse.Adresse1,
                  Adresse.Adresse2,
                  `${Adresse.CP} ${Adresse.Ville}`.trim(),
                ]
                  .filter(Boolean)
                  .join(', ')
              : '-',
          },
          ...(SIREN ? [{ key: 'siren', label: 'SIREN', children: SIREN }] : []),
        ]}
      />
      {absents.length > 0 && (
        <Alert
          type="warning"
          showIcon
          title={`Il manque au client : ${absents.join(' et ')}. À compléter dans sa fiche avant ${avant}.`}
          style={{ marginBottom: 16 }}
        />
      )}
    </>
  );
}

export function ChoixClient({ impose }: { impose?: Lien }) {
  const [membres, setMembres] = useState<MembreListe[]>();

  useEffect(() => {
    if (impose) return;
    appeler<MembreListe[]>('GET', '/membres')
      .then(setMembres)
      .catch(() => setMembres([])); // Zone vide : l'enregistrement le signalera
  }, [impose]);

  return (
    <Form.Item
      name="MembreUUID"
      label="Client"
      rules={[{ required: true, message: 'Choisissez un client' }]}
    >
      <Select
        disabled={!!impose || undefined}
        loading={!impose && !membres}
        placeholder="Nom, prénom ou entreprise"
        showSearch={{
          filterOption: (texte, option) =>
            sansAccent(option?.label ?? '').includes(sansAccent(texte)),
        }}
        options={
          impose
            ? [{ value: impose.PK_UUID, label: impose.NomComplet }]
            : membres?.map((m) => ({
                value: m.PK_UUID,
                label: m.FactureA
                  ? `${m.NomComplet} (facturation à ${m.FactureA})`
                  : m.NomComplet,
              }))
        }
      />
    </Form.Item>
  );
}

const sansAccent = (texte: string) =>
  texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Totaux calculés par le serveur pendant la saisie ; ceux enregistrés si le document est émis. */
function Totaux({ fiche }: { fiche?: Fiche }) {
  const form = Form.useFormInstance<SaisieCommune>();
  const saisie = Form.useWatch([], form) as SaisieCommune | undefined;
  const [totaux, setTotaux] = useState<TotauxFacture>();
  const [erreur, setErreur] = useState<string>();
  const emise = fiche !== undefined;
  // Comparé comme texte : un nouvel objet de même contenu ne relance pas le calcul
  const demande =
    !emise && saisie?.Lignes ? JSON.stringify(pourCalcul(saisie)) : undefined;

  useEffect(() => {
    if (!demande) return;
    const annulation = new AbortController();
    const minuterie = window.setTimeout(() => {
      const corps = JSON.parse(demande) as ReturnType<typeof pourCalcul>;

      if (
        corps.Lignes.some(
          (l) =>
            l?.Quantite == null || l.MontantHT == null || l.TauxTVA == null,
        )
      ) {
        // Ligne incomplète : le total affiché serait faux
        setTotaux(undefined);
        setErreur(undefined);
        return;
      }

      appeler<TotauxFacture>(
        'POST',
        '/factures/totaux',
        corps,
        annulation.signal,
      )
        .then((calcules) => {
          setTotaux(calcules);
          setErreur(undefined);
        })
        .catch((e: unknown) => {
          if (annulation.signal.aborted) return;
          setTotaux(undefined);
          setErreur(messageErreur(e));
        });
    }, 200);
    return () => {
      window.clearTimeout(minuterie);
      annulation.abort();
    };
  }, [demande]);

  const t = fiche
    ? {
        ...fiche.Totaux,
        HT: fiche.HT,
        TVA: fiche.TVA,
        TTC: fiche.TTC,
      }
    : totaux;
  const montant = (valeur?: number) =>
    valeur === undefined ? '-' : formaterEuros(valeur);
  const lignes: [string, string][] = [
    ...(t?.Remise
      ? ([
          ['Total des lignes HT', montant(t.Lignes)],
          ['Remise', montant(-t.Remise)],
        ] as [string, string][])
      : []),
    ['Total HT', montant(t?.HT)],
    ...(t?.Groupes ?? [])
      .filter((g) => g.TauxTVA > 0)
      .map((g): [string, string] => [
        `TVA ${formaterTaux(g.TauxTVA)} sur ${montant(g.Base)}`,
        montant(g.TVA),
      ]),
  ];

  return (
    <section aria-label="Totaux" style={{ marginBottom: 24 }}>
      {lignes.map(([libelle, valeur]) => (
        <Flex key={libelle} justify="space-between" gap={16}>
          <span>{libelle}</span>
          <span style={{ whiteSpace: 'nowrap' }}>{valeur}</span>
        </Flex>
      ))}
      <Flex justify="space-between" gap={16} style={{ marginTop: 8 }}>
        <Typography.Text strong style={{ fontSize: 16 }}>
          Total TTC
        </Typography.Text>
        <Typography.Text strong style={{ fontSize: 16 }}>
          {montant(t?.TTC)}
        </Typography.Text>
      </Flex>
      {erreur && (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 8 }} />
      )}
    </section>
  );
}
