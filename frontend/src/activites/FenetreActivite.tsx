import { Col, Form, Input, InputNumber, Radio, Row, Select } from 'antd';
import { useEffect, useState } from 'react';
import { appeler } from '../api';
import { ChampDate } from '../dates';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterTaux } from '../taux';
import type { Activite } from '../types';

type Saisie = Omit<Activite, 'PK_UUID' | 'NbParticipations'>;

const PAR_DEFAUT: Saisie = {
  Code: '',
  Description: '',
  Tarif: 0,
  TauxTVA: 0,
  Prestation: false,
  DateDebut: null,
  DateFin: null,
  Duree: 1,
};

interface ReglagesTVA {
  ExonerationTVA: string;
  TauxTVA: number[];
  TauxTVADefaut: number;
}

export function FenetreActivite({
  activite,
  surFermeture,
  surEnregistrement,
}: {
  /** Sans PK_UUID : création. */
  activite: Partial<Activite>;
  surFermeture: () => void;
  surEnregistrement: (nouvelle: boolean) => void;
}) {
  const { PK_UUID, NbParticipations: _, ...valeurs } = activite;

  return (
    <FenetreSaisie<Saisie>
      titre={PK_UUID ? "Modifier l'activité" : 'Nouvelle activité'}
      valeurs={{ ...PAR_DEFAUT, ...valeurs }}
      enregistrer={async (saisie) => {
        await (PK_UUID
          ? appeler('PUT', `/activites/${PK_UUID}`, saisie)
          : appeler('POST', '/activites', saisie));
        surEnregistrement(!PK_UUID);
      }}
      surFermeture={surFermeture}
    >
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
        <Input.TextArea autoSize={{ minRows: 1, maxRows: 4 }} maxLength={255} />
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
          <TauxTVA nouvelle={!PK_UUID && valeurs.TauxTVA === undefined} />
        </Col>
        <Col xs={24} sm={8}>
          <Nombre name="Duree" label="Quantité" max={1_000_000} decimales={0} />
        </Col>
      </Row>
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

/** Taux choisi dans la liste des paramètres ; celui par défaut pour une nouvelle activité. */
function TauxTVA({ nouvelle }: { nouvelle: boolean }) {
  const form = Form.useFormInstance<Saisie>();
  const actuel = Form.useWatch('TauxTVA', form);
  const [reglages, setReglages] = useState<ReglagesTVA>();

  useEffect(() => {
    appeler<ReglagesTVA>('GET', '/parametres/facturation')
      .then((lus) => {
        setReglages(lus);
        if (lus.ExonerationTVA !== 'aucune') {
          // Exonérée : toujours 0, même sur une activité existante (WIndependantSetTVA)
          form.setFieldsValue({ TauxTVA: 0 });
        } else if (nouvelle && !form.isFieldTouched('TauxTVA')) {
          // Une duplication garde le taux de l'activité copiée
          form.setFieldsValue({ TauxTVA: lus.TauxTVADefaut });
        }
      })
      .catch(() => undefined); // Sans la liste, le taux actuel reste proposé
  }, [form, nouvelle]);

  const exoneree =
    reglages !== undefined && reglages.ExonerationTVA !== 'aucune';

  // Un taux retiré de la liste reste visible sur les activités qui l'ont
  const taux = [...new Set([...(reglages?.TauxTVA ?? []), actuel ?? 0])].sort(
    (a, b) => b - a,
  );

  return (
    <Form.Item
      name="TauxTVA"
      label="Taux de TVA"
      extra={
        exoneree
          ? 'Association exonérée de TVA (voir Paramètres, Facturation).'
          : undefined
      }
      rules={[{ required: true, message: 'Choisissez un taux' }]}
    >
      <Select
        disabled={exoneree}
        options={taux.map((t) => ({ value: t, label: formaterTaux(t) }))}
      />
    </Form.Item>
  );
}
