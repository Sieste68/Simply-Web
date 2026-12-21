import {
  Alert,
  App,
  Button,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import { formaterTaux } from '../taux';
import { Formulaire } from './Formulaire';

interface Saisie {
  Banque: string;
  IBAN: string;
  BIC: string;
  MoyenPaiement: string;
  Penalite: string;
  Assureur: string;
  PoliceAssurance: string;
  ExonerationTVA: string;
  TauxTVA: number[];
  TauxTVADefaut: number;
}

/** Codes des virements : l'IBAN sera exigé à l'émission d'une facture. */
const VIREMENTS = ['30', '58'];

export function Facturation() {
  const { message } = App.useApp();
  const [moyens, setMoyens] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    appeler<{ Code: string; Libelle: string }[]>(
      'GET',
      '/parametres/moyens-paiement',
    )
      .then((liste) =>
        setMoyens(
          liste.map(({ Code, Libelle }) => ({ value: Code, label: Libelle })),
        ),
      )
      .catch((e: unknown) => message.error(messageErreur(e)));
  }, [message]);

  return (
    <Formulaire<Saisie>
      chemin="/parametres/facturation"
      lire={(reponse) => {
        const fiche = reponse as Saisie;
        return { ...fiche, IBAN: fiche.IBAN.replace(/(.{4})(?=.)/g, '$1 ') };
      }}
    >
      {() => (
        <>
          <Form.Item name="ExonerationTVA" label="TVA">
            <Radio.Group
              orientation="vertical"
              options={[
                { value: 'aucune', label: 'Association soumise à la TVA' },
                {
                  value: '293B',
                  label: 'Franchise en base (article 293 B du CGI)',
                },
                {
                  value: '261',
                  label: 'Exonération (article 261, 7-1°-a du CGI)',
                },
              ]}
            />
          </Form.Item>
          <TauxTVA />
          <Form.Item name="MoyenPaiement" label="Moyen de paiement habituel">
            <Select options={moyens} />
          </Form.Item>
          <Form.Item name="Banque" label="Banque">
            <Input maxLength={255} />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={16}>
              <Form.Item name="IBAN" label="IBAN">
                <Input maxLength={50} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="BIC" label="BIC">
                <Input maxLength={20} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item noStyle dependencies={['MoyenPaiement', 'IBAN']}>
            {({ getFieldValue }) =>
              VIREMENTS.includes(getFieldValue('MoyenPaiement') as string) &&
              !(getFieldValue('IBAN') as string)?.trim() && (
                <Alert
                  type="warning"
                  showIcon
                  title="Avec un virement, l'IBAN sera obligatoire pour émettre une facture."
                  style={{ marginBottom: 16 }}
                />
              )
            }
          </Form.Item>
          <Form.Item
            name="Penalite"
            label="Pénalités de retard"
            extra="Laissez vide pour imprimer le texte légal par défaut."
          >
            <Input.TextArea
              autoSize={{ minRows: 2, maxRows: 8 }}
              maxLength={2000}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="Assureur" label="Assureur et n° de police">
                <Input maxLength={255} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="PoliceAssurance"
                label="Couverture de l'assurance"
              >
                <Input maxLength={255} />
              </Form.Item>
            </Col>
          </Row>
        </>
      )}
    </Formulaire>
  );
}

/** Taux proposés pour les activités, et celui d'une nouvelle activité. */
function TauxTVA() {
  const form = Form.useFormInstance<Saisie>();
  const taux = (Form.useWatch('TauxTVA', form) ?? []).filter(
    (t): t is number => typeof t === 'number',
  );
  const exoneree = Form.useWatch('ExonerationTVA', form) !== 'aucune';

  return (
    <>
      <Form.Item
        label="Taux de TVA proposés"
        required
        extra="Proposés à la saisie des activités."
      >
        <Form.List
          name="TauxTVA"
          rules={[
            {
              validator: async (_, liste?: unknown[]) => {
                if (!liste?.length) {
                  throw new Error('Indiquez au moins un taux de TVA');
                }
              },
            },
          ]}
        >
          {(lignes, { add, remove }, { errors }) => (
            <Flex vertical gap={8}>
              {lignes.map(({ key, name }) => (
                <Flex key={key} gap={8} align="start">
                  <Form.Item
                    name={name}
                    noStyle
                    rules={[{ required: true, message: 'Indiquez un taux' }]}
                  >
                    <InputNumber<number>
                      aria-label={`Taux de TVA ${name + 1}`}
                      min={0}
                      max={100}
                      precision={2}
                      decimalSeparator=","
                      controls={false}
                      suffix="%"
                      style={{ width: 140 }}
                    />
                  </Form.Item>
                  <Button
                    icon={ICONES.supprimer}
                    aria-label={`Retirer le taux ${name + 1}`}
                    title="Retirer ce taux"
                    disabled={lignes.length === 1}
                    onClick={() => remove(name)}
                  />
                </Flex>
              ))}
              <Button
                icon={ICONES.ajouter}
                style={{ width: 'fit-content' }}
                onClick={() => add()}
              >
                Ajouter un taux
              </Button>
              <Form.ErrorList errors={errors} />
            </Flex>
          )}
        </Form.List>
      </Form.Item>
      <Form.Item
        name="TauxTVADefaut"
        label="Taux par défaut d'une nouvelle activité"
        extra={
          exoneree
            ? 'Association exonérée : une nouvelle activité prend 0 %.'
            : undefined
        }
        dependencies={['TauxTVA']}
        rules={[
          { required: true, message: 'Choisissez le taux par défaut' },
          {
            validator: async (_, valeur?: number) => {
              if (valeur !== undefined && !taux.includes(valeur)) {
                throw new Error('Ce taux doit faire partie de la liste');
              }
            },
          },
        ]}
      >
        <Select
          style={{ width: 140 }}
          options={[...new Set(taux)].map((t) => ({
            value: t,
            label: formaterTaux(t),
          }))}
        />
      </Form.Item>
    </>
  );
}
