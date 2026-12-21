import {
  Alert,
  App,
  AutoComplete,
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  InputNumber,
  Select,
  Table,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { aujourdhui, ChampDate, dateFr } from '../dates';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterEuros } from '../montants';
import type { FactureListe, FicheFacture, Reglement } from '../types';
import {
  STATUT_ANNULEE,
  STATUT_EMISE,
  STATUT_PAYEE,
  TYPE_AVOIR,
} from './statuts';

/** Mêmes natures que le serveur (et que 4D). */
const TYPES_PAIEMENT = [
  'Chèque',
  'Espèce',
  'Virement',
  'CB',
  'Chèque vacance (ANCV)',
  'Participation CE',
  'Prélèvement',
  'Coupon sport',
  'Chèque Sport',
  'Autre',
];

interface Saisie {
  Montant: number | null;
  DateEmission: string | null;
  TypePaiement?: string;
  NumeroCheque?: string;
  Banque?: string;
  CodeImputation?: string;
  CotisationSociale: boolean;
  Motif?: string;
}

/** « règlement », « acompte » sur un brouillon, « remboursement » sur un avoir. */
export const nommer = (f: Pick<FactureListe, 'Type' | 'Statut'>) =>
  f.Type === TYPE_AVOIR
    ? 'remboursement'
    : f.Statut >= STATUT_EMISE
      ? 'règlement'
      : 'acompte';

/** Règlements d'une facture émise, ou acomptes d'un brouillon ; reçu une fois tout payé. */
export function Reglements({
  facture,
  surChangement,
}: {
  facture: FicheFacture;
  surChangement: (facture: FicheFacture) => void;
}) {
  const { message } = App.useApp();
  /** Règlement à corriger ; l'ajout se fait depuis l'en-tête de la fenêtre. */
  const [edition, setEdition] = useState<Reglement>();
  const [retrait, setRetrait] = useState<Reglement>();
  const [envoi, setEnvoi] = useState(false);
  const emise = facture.Statut >= STATUT_EMISE;
  const avoir = facture.Type === TYPE_AVOIR;
  const annulee = facture.Statut === STATUT_ANNULEE;
  const chemin = `/factures/${facture.PK_UUID}`;

  const creerRecu = async () => {
    setEnvoi(true);

    try {
      surChangement(await appeler<FicheFacture>('POST', `${chemin}/recu`));
      message.success('Reçu créé');
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <section
      aria-label={avoir ? 'Remboursements' : emise ? 'Règlements' : 'Acomptes'}
      style={emise ? { marginBottom: 32 } : { marginTop: 32 }}
    >
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
          {avoir ? 'Remboursements' : emise ? 'Règlements' : 'Acomptes reçus'}
        </Typography.Title>
        <Flex gap={8} wrap>
          {!avoir &&
            facture.Statut >= STATUT_PAYEE &&
            (facture.QuittanceNumero > 0 ? (
              <Button
                icon={ICONES.pdf}
                href={`/api${chemin}/recu`}
                target="_blank"
              >
                Ouvrir le reçu
              </Button>
            ) : (
              !annulee && (
                <Button icon={ICONES.pdf} loading={envoi} onClick={creerRecu}>
                  Créer le reçu
                </Button>
              )
            ))}
        </Flex>
      </Flex>
      {facture.Reglements.length > 0 && (
        <Table<Reglement>
          rowKey="PK_UUID"
          size="small"
          pagination={false}
          dataSource={facture.Reglements}
          scroll={{ x: 640 }}
          style={{ marginTop: 12 }}
          columns={[
            {
              title: 'Date',
              width: 110,
              render: (_, r) => dateFr(r.DateEmission),
            },
            {
              title: 'Paiement',
              render: (_, r) => (
                <>
                  <div>
                    {emise && r.Acompte && 'Acompte, '}
                    {[r.TypePaiement, r.NumeroCheque].filter(Boolean).join(' ')}
                  </div>
                  {(r.Banque || r.CodeImputation) && (
                    <Typography.Text type="secondary">
                      {[
                        r.Banque,
                        r.CodeImputation && `Imputation ${r.CodeImputation}`,
                      ]
                        .filter(Boolean)
                        .join(' - ')}
                    </Typography.Text>
                  )}
                </>
              ),
            },
            {
              title: 'Montant',
              align: 'right',
              width: 120,
              render: (_, r) => formaterEuros(r.Montant),
            },
            {
              title: 'Actions',
              align: 'right',
              width: 200,
              render: (_, r) =>
                r.Fige ? (
                  <Typography.Text type="secondary">
                    {annulee
                      ? 'Facture annulée'
                      : r.Acompte && emise
                        ? 'Sur la facture'
                        : 'Vérifié'}
                  </Typography.Text>
                ) : (
                  <>
                    <Button
                      type="link"
                      size="small"
                      icon={ICONES.modifier}
                      onClick={() => setEdition(r)}
                    >
                      Corriger
                    </Button>
                    <Button
                      type="link"
                      size="small"
                      danger
                      icon={ICONES.supprimer}
                      onClick={() => setRetrait(r)}
                    >
                      Retirer
                    </Button>
                  </>
                ),
            },
          ]}
        />
      )}
      {((emise && !annulee) || (!emise && facture.Acompte > 0)) && (
        <Flex justify="space-between" gap={16} style={{ marginTop: 12 }}>
          <Typography.Text strong>
            {avoir
              ? 'Reste à rembourser'
              : emise
                ? 'Reste à payer'
                : 'Total des acomptes'}
          </Typography.Text>
          <Typography.Text strong>
            {formaterEuros(emise ? facture.Reste : facture.Acompte)}
          </Typography.Text>
        </Flex>
      )}
      <Corrections facture={facture} />
      {edition && (
        <FenetreReglement
          facture={facture}
          reglement={edition}
          surFermeture={() => setEdition(undefined)}
          surChangement={surChangement}
        />
      )}
      {retrait && (
        <FenetreSaisie<{ Motif: string }>
          titre={`Retirer ${emise ? 'ce' : 'cet'} ${nommer(facture)} de ${formaterEuros(retrait.Montant)} ?`}
          action={{ texte: 'Retirer', icone: ICONES.supprimer, danger: true }}
          valeurs={{}}
          surFermeture={() => setRetrait(undefined)}
          enregistrer={async (saisie) =>
            surChangement(
              await appeler<FicheFacture>(
                'POST',
                `${chemin}/reglements/${retrait.PK_UUID}/retrait`,
                saisie,
              ),
            )
          }
        >
          <p>
            Il est aussi retiré de la caisse. Ses valeurs restent visibles dans
            les corrections de la facture.
          </p>
          <AvertissementRecu facture={facture} />
          <Motif />
        </FenetreSaisie>
      )}
    </section>
  );
}

/** Ajout ou correction d'un règlement ; ouverte aussi depuis la liste des factures. */
export function FenetreReglement({
  facture,
  reglement = {},
  surFermeture,
  surChangement,
}: {
  facture: FactureListe & Partial<Pick<FicheFacture, 'QuittanceNumero'>>;
  /** Absent : ajout. */
  reglement?: Partial<Reglement>;
  surFermeture: () => void;
  surChangement: (facture: FicheFacture) => void;
}) {
  const id = reglement.PK_UUID;
  const emise = facture.Statut >= STATUT_EMISE;
  const chemin = `/factures/${facture.PK_UUID}/reglements`;
  const [imputations, setImputations] = useState<string[]>([]);

  useEffect(() => {
    appeler<string[]>('GET', '/factures/imputations')
      .then(setImputations)
      .catch(() => undefined); // Sans propositions, la saisie reste libre
  }, []);

  return (
    <FenetreSaisie<Saisie>
      titre={`${id ? 'Corriger' : 'Ajouter'} un ${nommer(facture)}${emise ? `, ${facture.Type === TYPE_AVOIR ? 'avoir' : 'facture'} ${facture.IDFacture}` : ''}`}
      valeurs={{
        // Comme dans 4D : le reste à payer est proposé
        Montant: reglement.Montant ?? (emise ? facture.Reste : null),
        DateEmission: id ? reglement.DateEmission : aujourdhui(),
        TypePaiement: reglement.TypePaiement || undefined,
        NumeroCheque: reglement.NumeroCheque,
        Banque: reglement.Banque,
        CodeImputation: reglement.CodeImputation,
        CotisationSociale: reglement.CotisationSociale ?? false,
      }}
      surFermeture={surFermeture}
      enregistrer={async (saisie) => {
        const corps = {
          ...saisie,
          // Zones masquées selon la nature du paiement
          NumeroCheque: saisie.NumeroCheque ?? '',
          Banque: saisie.Banque ?? '',
          CodeImputation: saisie.CodeImputation ?? '',
        };
        surChangement(
          await (id
            ? appeler<FicheFacture>('PUT', `${chemin}/${id}`, corps)
            : appeler<FicheFacture>('POST', chemin, corps)),
        );
      }}
    >
      {id && <AvertissementRecu facture={facture} />}
      {emise && !id && (
        <p>
          {facture.NomClient && `${facture.NomClient}, `}reste à
          {facture.Type === TYPE_AVOIR ? ' rembourser' : ' payer'} :{' '}
          <strong>{formaterEuros(facture.Reste)}</strong>
        </p>
      )}
      <Form.Item
        name="Montant"
        label="Montant"
        rules={[{ required: true, message: 'Le montant est obligatoire' }]}
        extra={
          emise
            ? undefined
            : 'Déduit du net à payer, et imprimé sur la facture à son émission.'
        }
      >
        <InputNumber<number>
          autoFocus
          min={0.01}
          precision={2}
          decimalSeparator=","
          controls={false}
          suffix="€"
          style={{ width: '100%' }}
        />
      </Form.Item>
      <ChampDate
        name="DateEmission"
        label="Date"
        rules={[{ required: true, message: 'La date est obligatoire' }]}
      />
      <Form.Item
        name="TypePaiement"
        label="Nature du paiement"
        rules={[
          { required: true, message: 'Choisissez une nature de paiement' },
        ]}
      >
        <Select
          options={TYPES_PAIEMENT.map((value) => ({ value, label: value }))}
        />
      </Form.Item>
      <Form.Item noStyle dependencies={['TypePaiement']}>
        {({ getFieldValue }) =>
          getFieldValue('TypePaiement') === 'Chèque' && (
            <>
              <Form.Item name="NumeroCheque" label="Numéro du chèque">
                <Input maxLength={50} />
              </Form.Item>
              {emise && (
                <Form.Item name="Banque" label="Banque du chèque">
                  <Input maxLength={100} />
                </Form.Item>
              )}
            </>
          )
        }
      </Form.Item>
      <Form.Item name="CodeImputation" label="Code d'imputation">
        <AutoComplete
          maxLength={100}
          options={imputations.map((value) => ({ value }))}
          showSearch={{
            filterOption: (texte, option) =>
              (option?.value ?? '').toLowerCase().includes(texte.toLowerCase()),
          }}
        />
      </Form.Item>
      <Form.Item name="CotisationSociale" valuePropName="checked">
        <Checkbox>Soumis à cotisation sociale</Checkbox>
      </Form.Item>
      {id && <Motif />}
    </FenetreSaisie>
  );
}

function Motif() {
  return (
    <Form.Item
      name="Motif"
      label="Motif"
      rules={[
        {
          required: true,
          whitespace: true,
          message: 'Le motif est obligatoire',
        },
      ]}
    >
      <Input maxLength={255} placeholder="Erreur de saisie, chèque refusé…" />
    </Form.Item>
  );
}

function AvertissementRecu({
  facture,
}: {
  facture: Partial<Pick<FicheFacture, 'QuittanceNumero'>>;
}) {
  return (
    !!facture.QuittanceNumero && (
      <Alert
        type="warning"
        showIcon
        title="Le reçu déjà créé sera annulé : un nouveau reçu aura un autre numéro."
        style={{ marginBottom: 16 }}
      />
    )
  );
}

/** Ce qui a été corrigé, par qui et pourquoi. */
function Corrections({ facture }: { facture: FicheFacture }) {
  if (facture.Corrections.length === 0) return null;

  const decrire = (
    v: Pick<
      Reglement,
      'Montant' | 'TypePaiement' | 'NumeroCheque' | 'DateEmission'
    >,
  ) =>
    [
      formaterEuros(v.Montant),
      [v.TypePaiement, v.NumeroCheque].filter(Boolean).join(' '),
      dateFr(v.DateEmission),
    ]
      .filter(Boolean)
      .join(', ');

  return (
    <div style={{ marginTop: 16 }}>
      <Typography.Text strong>Corrections</Typography.Text>
      <ul style={{ paddingInlineStart: 20, marginBlock: 4 }}>
        {facture.Corrections.map((c) => (
          <li key={c.PK_UUID}>
            {dateFr(c.Date)}, {c.Par} : {decrire(c.Avant)}{' '}
            {c.Apres ? `remplacé par ${decrire(c.Apres)}` : 'retiré'} ({c.Motif}
            )
          </li>
        ))}
      </ul>
    </div>
  );
}
