import {
  App,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Select,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { SelecteurTVA } from '../SelecteurTVA';
import { useReglagesTVA, type ReglagesTVA, type TVA } from '../taux';
import type { Activite, LigneFacture } from '../types';

/** Même limite que le serveur. */
const QUANTITE_MAX = 100_000;

/** Ligne à l'écran : taux et motif forment un seul choix. */
export type LigneSaisie = Omit<LigneFacture, 'TauxTVA' | 'MotifTVA'> & {
  TVA: TVA;
};

const TEXTES = {
  facture: { a: 'à la facture', dans: 'dans la facture' },
  devis: { a: 'au devis', dans: 'dans le devis' },
};

/** Lignes d'une facture ou d'un devis : choisies dans les activités, ou libres. */
export function LignesFacture({
  document,
  figees,
  surModification,
}: {
  document: keyof typeof TEXTES;
  /** Document émis : le régime de TVA actuel ne s'y applique pas. */
  figees: boolean;
  /** Appelée pour un ajout ou un retrait, que le formulaire ne signale pas toujours. */
  surModification: () => void;
}) {
  const form = Form.useFormInstance<{ Lignes: LigneSaisie[] }>();
  const { message } = App.useApp();
  const reglages = useReglagesTVA();
  const [activites, setActivites] = useState<Activite[]>([]);

  useEffect(() => {
    appeler<Activite[]>('GET', '/activites?filtre=toutes')
      .then(setActivites)
      .catch(() => undefined); // Les lignes libres restent possibles
  }, []);

  useEffect(() => {
    // Le régime a pu changer depuis l'enregistrement : le serveur l'appliquera aussi
    if (reglages && !figees) {
      const lignes = form.getFieldValue('Lignes') as LigneSaisie[];
      form.setFieldsValue({
        Lignes: lignes.map((l) => ({ ...l, TVA: reglages.appliquer(l.TVA) })),
      });
    }
  }, [form, reglages, figees]);

  return (
    <Form.List name="Lignes">
      {(champs, { add, remove }) => {
        const ajouter = (ligne: LigneSaisie) => {
          add(ligne);
          surModification();
        };

        /**
         * Même activité choisie de nouveau : la quantité augmente de 1.
         * Description, prix ou TVA modifiés sur la ligne : nouvelle ligne.
         */
        const ajouterActivite = (a: Activite) => {
          const { TauxTVA, MotifTVA } = a;
          const tva = reglages?.appliquer(a) ?? { TauxTVA, MotifTVA };
          const lignes = form.getFieldValue('Lignes') as LigneSaisie[];
          const rang = lignes.findIndex(
            (l) =>
              l.CodeActivite === a.Code &&
              l.Description === a.Description &&
              l.MontantHT === a.Tarif &&
              l.TVA.TauxTVA === tva.TauxTVA &&
              l.TVA.MotifTVA === tva.MotifTVA &&
              (l.Quantite ?? 0) < QUANTITE_MAX,
          );
          if (rang < 0) {
            ajouter({
              CodeActivite: a.Code,
              Description: a.Description,
              Quantite: 1, // comme dans 4D
              MontantHT: a.Tarif,
              TVA: tva,
            });
            return;
          }
          // Quantité vidée à l'écran : on repart de 0
          const quantite = (lignes[rang].Quantite ?? 0) + 1;
          form.setFieldValue(['Lignes', rang, 'Quantite'], quantite);
          surModification();
          void message.info(
            `${a.Code} est déjà ${TEXTES[document].dans} : quantité portée à ${quantite}`,
          );
        };

        return (
          <Flex vertical gap={12} style={{ marginBottom: 24 }}>
            <Typography.Title level={2} style={{ fontSize: 16, margin: 0 }}>
              Lignes
            </Typography.Title>
            {champs.length === 0 && (
              <Typography.Text type="secondary">
                Aucune ligne pour l'instant.
              </Typography.Text>
            )}
            {champs.map(({ key, name }) => (
              <Ligne
                key={key}
                rang={name}
                reglages={reglages}
                surRetrait={() => {
                  remove(name);
                  surModification();
                }}
              />
            ))}
            <Flex gap={8} wrap>
              <Select<string>
                aria-label={`Ajouter une activité ${TEXTES[document].a}`}
                // Toujours vide : chaque choix ajoute une ligne
                value={null}
                placeholder="Ajouter une activité ou une prestation"
                style={{ width: 380, maxWidth: '100%' }}
                showSearch={{ optionFilterProp: 'label' }}
                options={activites.map((a) => ({
                  value: a.PK_UUID,
                  label: `${a.Code} - ${a.Description}${a.DateDebut ? ` (${dateFr(a.DateDebut)})` : ''}`,
                }))}
                onSelect={(id) => {
                  const a = activites.find((x) => x.PK_UUID === id);
                  if (a) {
                    ajouterActivite(a);
                  }
                }}
              />
              <Button
                icon={ICONES.ajouter}
                onClick={() =>
                  ajouter({
                    CodeActivite: '',
                    Description: '',
                    Quantite: 1,
                    MontantHT: 0,
                    TVA: reglages?.parDefaut ?? { TauxTVA: 0, MotifTVA: '' },
                  })
                }
              >
                Ligne libre
              </Button>
            </Flex>
          </Flex>
        );
      }}
    </Form.List>
  );
}

function Ligne({
  rang,
  reglages,
  surRetrait,
}: {
  rang: number;
  reglages?: ReglagesTVA;
  surRetrait: () => void;
}) {
  const form = Form.useFormInstance<{ Lignes: LigneSaisie[] }>();
  const ligne = Form.useWatch(['Lignes', rang], form) as
    LigneSaisie | undefined;
  const total =
    ligne?.Quantite != null && ligne.MontantHT != null
      ? formaterEuros(
          (Math.round(ligne.MontantHT * 100) * ligne.Quantite) / 100,
        )
      : '-';
  const serre = { marginBottom: 8 };
  const obligatoire = (message: string) => [{ required: true, message }];

  return (
    <Card
      size="small"
      role="group"
      aria-label={`Ligne ${rang + 1}`}
      styles={{ body: { paddingBottom: 4 } }}
    >
      <Row gutter={12}>
        <Col xs={24} sm={5}>
          <Form.Item name={[rang, 'CodeActivite']} label="Code" style={serre}>
            <Input maxLength={255} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={19}>
          <Form.Item
            name={[rang, 'Description']}
            label="Description"
            style={serre}
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'La description est obligatoire',
              },
            ]}
          >
            <Input maxLength={255} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={12}>
        <Col xs={12} sm={5}>
          <Form.Item
            name={[rang, 'Quantite']}
            label="Quantité"
            style={serre}
            rules={obligatoire('Indiquez la quantité')}
          >
            <InputNumber<number>
              min={1}
              max={QUANTITE_MAX}
              precision={0}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>
        <Col xs={12} sm={6}>
          <Form.Item
            name={[rang, 'MontantHT']}
            label="Prix unitaire HT"
            style={serre}
            rules={[
              ...obligatoire('Indiquez le prix'),
              {
                type: 'number',
                min: 0,
                message: 'Prix négatif impossible : utilisez la remise',
              },
            ]}
          >
            <InputNumber<number>
              max={9_999_999}
              precision={2}
              decimalSeparator=","
              controls={false}
              suffix="€"
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>
        <Col xs={12} sm={5}>
          <Form.Item name={[rang, 'TVA']} label="TVA" style={serre}>
            <SelecteurTVA reglages={reglages} />
          </Form.Item>
        </Col>
        <Col xs={12} sm={8}>
          <Form.Item label="Total HT" style={serre}>
            <Flex align="center" justify="space-between" gap={8}>
              <Typography.Text strong>{total}</Typography.Text>
              <Popconfirm
                title="Retirer cette ligne ?"
                okText="Retirer"
                okButtonProps={{ danger: true }}
                onConfirm={surRetrait}
              >
                <Button type="link" size="small" danger icon={ICONES.supprimer}>
                  Retirer
                </Button>
              </Popconfirm>
            </Flex>
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}
