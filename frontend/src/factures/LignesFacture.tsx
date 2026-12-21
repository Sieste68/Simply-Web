import {
  App,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { optionsTaux, useReglagesTVA } from '../taux';
import type { Activite, LigneFacture } from '../types';

/** Même limite que le serveur. */
const QUANTITE_MAX = 100_000;

type Reglages = ReturnType<typeof useReglagesTVA>;

/** Lignes de la facture : choisies dans les activités, ou libres. */
export function LignesFacture({
  surModification,
}: {
  /** Appelée pour un ajout ou un retrait, que le formulaire ne signale pas toujours. */
  surModification: () => void;
}) {
  const form = Form.useFormInstance<{ Lignes: LigneFacture[] }>();
  const { message } = App.useApp();
  const reglages = useReglagesTVA();
  const exoneree = reglages?.exoneree ?? false;
  const [activites, setActivites] = useState<Activite[]>([]);

  useEffect(() => {
    appeler<Activite[]>('GET', '/activites?filtre=toutes')
      .then(setActivites)
      .catch(() => undefined); // Les lignes libres restent possibles
  }, []);

  useEffect(() => {
    // Exonérée : le serveur force aussi les taux à 0
    if (exoneree) {
      const lignes = form.getFieldValue('Lignes') as LigneFacture[];
      form.setFieldsValue({
        Lignes: lignes.map((l) => ({ ...l, TauxTVA: 0 })),
      });
    }
  }, [form, exoneree]);

  return (
    <Form.List name="Lignes">
      {(champs, { add, remove }) => {
        const ajouter = (ligne: LigneFacture) => {
          add(exoneree ? { ...ligne, TauxTVA: 0 } : ligne);
          surModification();
        };

        /**
         * Même activité choisie de nouveau : la quantité augmente de 1.
         * Description, prix ou TVA modifiés sur la ligne : nouvelle ligne.
         */
        const ajouterActivite = (a: Activite) => {
          const tauxTVA = exoneree ? 0 : a.TauxTVA;
          const lignes = form.getFieldValue('Lignes') as LigneFacture[];
          const rang = lignes.findIndex(
            (l) =>
              l.CodeActivite === a.Code &&
              l.Description === a.Description &&
              l.MontantHT === a.Tarif &&
              l.TauxTVA === tauxTVA &&
              (l.Quantite ?? 0) < QUANTITE_MAX,
          );
          if (rang < 0) {
            ajouter({
              CodeActivite: a.Code,
              Description: a.Description,
              Quantite: 1, // comme dans 4D
              MontantHT: a.Tarif,
              TauxTVA: tauxTVA,
            });
            return;
          }
          // Quantité vidée à l'écran : on repart de 0
          const quantite = (lignes[rang].Quantite ?? 0) + 1;
          form.setFieldValue(['Lignes', rang, 'Quantite'], quantite);
          surModification();
          void message.info(
            `${a.Code} est déjà dans la facture : quantité portée à ${quantite}`,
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
                aria-label="Ajouter une activité à la facture"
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
                    TauxTVA: reglages?.TauxTVADefaut ?? 0,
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
  reglages: Reglages;
  surRetrait: () => void;
}) {
  const form = Form.useFormInstance<{ Lignes: LigneFacture[] }>();
  const ligne = Form.useWatch(['Lignes', rang], form) as
    LigneFacture | undefined;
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
          <Form.Item
            name={[rang, 'TauxTVA']}
            label="TVA"
            style={serre}
            rules={obligatoire('Choisissez un taux')}
          >
            <Select
              // undefined laisse agir le formulaire (facture émise)
              disabled={reglages?.exoneree || undefined}
              options={optionsTaux(reglages?.TauxTVA, ligne?.TauxTVA)}
            />
          </Form.Item>
        </Col>
        <Col xs={12} sm={8}>
          <Form.Item label="Total HT" style={serre}>
            <Flex align="center" justify="space-between" gap={8}>
              <Typography.Text strong>{total}</Typography.Text>
              <Button
                type="link"
                size="small"
                danger
                icon={ICONES.supprimer}
                onClick={surRetrait}
              >
                Retirer
              </Button>
            </Flex>
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}
