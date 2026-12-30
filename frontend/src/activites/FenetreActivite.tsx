import {
  Alert,
  Checkbox,
  ConfigProvider,
  Col,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler } from '../api';
import { ChampDate } from '../dates';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { useFicheVerrouillee } from '../verrou';
import { SelecteurTVA } from '../SelecteurTVA';
import { useReglagesTVA, type TVA } from '../taux';
import type { Activite } from '../types';

type Saisie = Omit<
  Activite,
  'PK_UUID' | 'NbParticipations' | 'TauxTVA' | 'MotifTVA'
> & { TVA: TVA };

const PAR_DEFAUT: Saisie = {
  Code: '',
  Description: '',
  Tarif: 0,
  TVA: { TauxTVA: 0, MotifTVA: '' },
  Prestation: true, // Prestation sans date par défaut (demande du 25/12/2026)
  DateDebut: null,
  DateFin: null,
  Duree: 1,
  CotisationRecu: false,
};

export function FenetreActivite({
  activite: transmise,
  surFermeture,
  surEnregistrement,
}: {
  /** Sans PK_UUID : création. */
  activite: Partial<Activite>;
  surFermeture: () => void;
  surEnregistrement: (nouvelle: boolean) => void;
}) {
  // Activité ouverte ailleurs : consultable, pas modifiable ; relue, la fenêtre repart de la fiche relue
  const [activite, setActivite] = useState(transmise);
  const [version, setVersion] = useState(0);
  const verrou = useFicheVerrouillee(
    'Activites',
    transmise.PK_UUID,
    async () => {
      setActivite(
        await appeler<Activite>('GET', `/activites/${transmise.PK_UUID}`),
      );
      setVersion((v) => v + 1);
    },
  );
  const {
    PK_UUID,
    NbParticipations: _,
    TauxTVA,
    MotifTVA = '',
    ...valeurs
  } = activite;

  return (
    <FenetreSaisie<Saisie>
      key={version}
      titre={PK_UUID ? "Modifier l'activité" : 'Nouvelle activité'}
      action={{
        texte: 'Enregistrer',
        icone: ICONES.enregistrer,
        bloque: !verrou.libre,
      }}
      valeurs={{
        ...PAR_DEFAUT,
        ...valeurs,
        ...(TauxTVA !== undefined && { TVA: { TauxTVA, MotifTVA } }),
      }}
      enregistrer={async ({ TVA: tva, ...reste }) => {
        const saisie = { ...reste, ...tva };
        await (PK_UUID
          ? appeler('PUT', `/activites/${PK_UUID}`, saisie)
          : appeler('POST', '/activites', saisie));
        surEnregistrement(!PK_UUID);
      }}
      surFermeture={surFermeture}
    >
      {verrou.bandeau}
      <ConfigProvider componentDisabled={!verrou.libre}>
        <Form.Item name="Prestation" label="Type">
          <Radio.Group
            options={[
              { value: false, label: 'Activité datée' },
              { value: true, label: 'Prestation sans date' },
            ]}
          />
        </Form.Item>
        <Form.Item
          name="Code"
          label="Code"
          extra="Unique, 10 caractères au plus."
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Le code est obligatoire',
            },
          ]}
        >
          <Input maxLength={10} autoFocus style={{ width: 180 }} />
        </Form.Item>
        <Form.Item name="Description" label="Description">
          <Input.TextArea
            autoSize={{ minRows: 1, maxRows: 4 }}
            maxLength={255}
          />
        </Form.Item>
        <Form.Item noStyle dependencies={['Prestation']}>
          {({ getFieldValue }) =>
            !getFieldValue('Prestation') && (
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <ChampDate
                    name="DateDebut"
                    label="Du"
                    futurPermis
                    extra="Sans aucune date, la fiche devient une prestation."
                  />
                </Col>
                <Col xs={24} sm={12}>
                  <ChampDate
                    name="DateFin"
                    label="Au"
                    futurPermis
                    dependencies={['DateDebut']}
                    rules={[
                      ({ getFieldValue: lire }) => ({
                        validator: (_regle, fin: string | null) => {
                          const debut = lire('DateDebut') as string | null;
                          return fin && debut && fin < debut
                            ? Promise.reject(
                                new Error(
                                  'La date de fin doit suivre la date de début',
                                ),
                              )
                            : Promise.resolve();
                        },
                      }),
                    ]}
                  />
                </Col>
              </Row>
            )
          }
        </Form.Item>
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Nombre
              name="Tarif"
              label="Tarif HT"
              suffixe="€"
              max={9_999_999}
              negatif
            />
          </Col>
          <Col xs={24} sm={8}>
            <ChampTVA nouvelle={!PK_UUID && TauxTVA === undefined} />
          </Col>
          <Col xs={24} sm={8}>
            <Nombre
              name="Duree"
              label="Quantité"
              max={1_000_000}
              decimales={0}
            />
          </Col>
        </Row>
        <Form.Item name="CotisationRecu" valuePropName="checked">
          <Checkbox>Ouvre droit à reçu fiscal</Checkbox>
        </Form.Item>
        <Form.Item noStyle dependencies={['CotisationRecu']}>
          {({ getFieldValue }) =>
            getFieldValue('CotisationRecu') && (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
                title="Seulement si la cotisation ne donne aucune contrepartie réelle"
                description="Cours, accès aux activités, licence sportive ou séjour sont des contreparties : pas de reçu fiscal. Un titre honorifique (membre bienfaiteur) n'en est pas une. Un reçu délivré à tort expose l'association à une amende : en cas de doute, demandez à un comptable. La facture payée de cette cotisation pourra alors donner un reçu fiscal."
              />
            )
          }
        </Form.Item>
      </ConfigProvider>
    </FenetreSaisie>
  );
}

function Nombre({
  name,
  label,
  max,
  suffixe,
  extra,
  decimales = 2,
  negatif = false,
}: {
  name: keyof Saisie;
  label: string;
  max: number;
  suffixe?: string;
  extra?: string;
  decimales?: number;
  negatif?: boolean;
}) {
  return (
    <Form.Item
      name={name}
      label={label}
      extra={extra}
      rules={[{ required: true, message: 'Indiquez un nombre' }]}
    >
      <InputNumber<number>
        min={negatif ? -max : 0}
        max={max}
        precision={decimales}
        decimalSeparator=","
        controls={false}
        suffix={suffixe}
        style={{ width: '100%' }}
      />
    </Form.Item>
  );
}

/** Taux ou motif d'exonération ; choix par défaut des paramètres pour une nouvelle activité. */
function ChampTVA({ nouvelle }: { nouvelle: boolean }) {
  const form = Form.useFormInstance<Saisie>();
  const reglages = useReglagesTVA();

  useEffect(() => {
    if (!reglages) return;

    if (nouvelle && !form.isFieldTouched('TVA')) {
      // Une duplication garde la TVA de l'activité copiée
      form.setFieldValue('TVA', reglages.parDefaut);
    } else {
      // Le régime a pu changer depuis l'enregistrement (WIndependantSetTVA)
      form.setFieldValue(
        'TVA',
        reglages.appliquer(form.getFieldValue('TVA') as TVA),
      );
    }
  }, [form, nouvelle, reglages]);

  return (
    <Form.Item
      name="TVA"
      label="TVA"
      extra={
        reglages?.imposee
          ? 'Association exonérée de TVA (voir Paramètres, Facturation).'
          : undefined
      }
      rules={[
        {
          validator: async (_, tva: TVA) => {
            if (reglages?.mixte && tva.TauxTVA === 0 && !tva.MotifTVA) {
              throw new Error('Choisissez un taux ou une exonération');
            }
          },
        },
      ]}
    >
      <SelecteurTVA reglages={reglages} />
    </Form.Item>
  );
}
