import {
  Checkbox,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Segmented,
  Select,
  Typography,
} from 'antd';
import { appeler } from '../api';
import { aujourdhui, ChampDate } from '../dates';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterEuros } from '../montants';
import { ChampImputation, ChampsPaiement } from '../paiement';
import { formaterTaux, useReglagesTVA } from '../taux';
import type { Mouvement } from '../types';

interface Saisie {
  Recette: boolean;
  DateEmission: string | null;
  Description: string;
  MontantTTC: number | null;
  /** Aide au calcul, non enregistrée ; vide si la TVA est saisie à la main. */
  Taux?: number;
  MontantTVA: number | null;
  TypePaiement?: string;
  NumeroCheque?: string;
  CodeImputation?: string;
  PieceNumero?: string;
  CotisationSociale: boolean;
}

const REFERENCE = (
  <Form.Item name="PieceNumero" label="Numéro de pièce">
    <Input maxLength={50} placeholder="Référence du justificatif" />
  </Form.Item>
);

/** Ajout ou modification d'un mouvement saisi à la main. */
export function FenetreMouvement({
  mouvement = {},
  surFermeture,
  surEnregistrement,
}: {
  /** Sans PK_UUID : ajout, avec les valeurs copiées s'il y en a. */
  mouvement?: Partial<Mouvement>;
  surFermeture: () => void;
  surEnregistrement: () => void;
}) {
  const id = mouvement.PK_UUID;

  return (
    <FenetreSaisie<Saisie>
      titre={id ? 'Modifier le mouvement' : 'Nouveau mouvement'}
      valeurs={{
        Recette: mouvement.Recette ?? false,
        DateEmission: id ? mouvement.DateEmission : aujourdhui(),
        Description: mouvement.Description,
        MontantTTC: mouvement.MontantTTC,
        Taux: mouvement.MontantTVA ? undefined : 0,
        MontantTVA: mouvement.MontantTVA ?? 0,
        TypePaiement: mouvement.TypePaiement || undefined,
        NumeroCheque: mouvement.NumeroCheque,
        CodeImputation: mouvement.CodeImputation,
        PieceNumero: mouvement.PieceNumero,
        CotisationSociale: mouvement.CotisationSociale ?? false,
      }}
      surFermeture={surFermeture}
      enregistrer={async ({ Taux: _, ...saisie }) => {
        await appeler(id ? 'PUT' : 'POST', `/caisse${id ? `/${id}` : ''}`, {
          ...saisie,
          MontantTVA: saisie.MontantTVA ?? 0,
          NumeroCheque: saisie.NumeroCheque ?? '',
          CodeImputation: saisie.CodeImputation ?? '',
          PieceNumero: saisie.PieceNumero ?? '',
        });
        surEnregistrement();
      }}
    >
      <Montants />
      <ChampsPaiement />
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <ChampImputation />
        </Col>
        <Col xs={24} sm={12}>
          {REFERENCE}
        </Col>
      </Row>
      <Form.Item name="CotisationSociale" valuePropName="checked">
        <Checkbox>Soumis à cotisation sociale</Checkbox>
      </Form.Item>
    </FenetreSaisie>
  );
}

/** Sens, date, description et montants ; la TVA est proposée d'après le taux choisi. */
function Montants() {
  const form = Form.useFormInstance<Saisie>();
  const reglages = useReglagesTVA();
  const recette = Form.useWatch('Recette', form) as boolean | undefined;
  const taux = Form.useWatch('Taux', form) as number | undefined;
  const ttc = (Form.useWatch('MontantTTC', form) as number | null) ?? 0;
  const tva = (Form.useWatch('MontantTVA', form) as number | null) ?? 0;
  /** Association exonérée : une recette ne porte pas de TVA (contrôlé aussi par le serveur). */
  const sansTVA = !!recette && !!reglages?.imposee;

  const calculer = () => {
    const { MontantTTC, Taux } = form.getFieldsValue();
    if (Taux === undefined) return;
    form.setFieldsValue({
      MontantTVA:
        Math.round(((MontantTTC ?? 0) * 100 * Taux) / (100 + Taux)) / 100,
    });
  };

  return (
    <>
      <Form.Item name="Recette" label="Sens">
        <Segmented
          options={[
            { value: false, label: 'Dépense' },
            { value: true, label: 'Recette' },
          ]}
          onChange={(choisi) => {
            if (choisi && reglages?.imposee) {
              form.setFieldsValue({ Taux: 0, MontantTVA: 0 });
            }
          }}
        />
      </Form.Item>
      <ChampDate
        name="DateEmission"
        label="Date"
        rules={[{ required: true, message: 'La date est obligatoire' }]}
      />
      <Form.Item
        name="Description"
        label="Description"
        rules={[
          {
            required: true,
            whitespace: true,
            message: 'La description est obligatoire',
          },
        ]}
      >
        <Input autoFocus maxLength={255} />
      </Form.Item>
      <Row gutter={16}>
        <Col xs={24} sm={9}>
          <Form.Item
            name="MontantTTC"
            label="Montant TTC"
            rules={[{ required: true, message: 'Le montant est obligatoire' }]}
          >
            <InputNumber<number>
              min={0.01}
              precision={2}
              decimalSeparator=","
              controls={false}
              suffix="€"
              style={{ width: '100%' }}
              onChange={calculer}
            />
          </Form.Item>
        </Col>
        <Col xs={12} sm={7}>
          <Form.Item name="Taux" label="Taux de TVA">
            <Select
              disabled={sansTVA}
              placeholder="Libre"
              options={[...new Set([...(reglages?.TauxTVA ?? []), 0])].map(
                (value) => ({ value, label: formaterTaux(value) }),
              )}
              onChange={calculer}
            />
          </Form.Item>
        </Col>
        <Col xs={12} sm={8}>
          <Form.Item
            name="MontantTVA"
            label="Dont TVA"
            dependencies={['MontantTTC']}
            rules={[
              ({ getFieldValue }) => ({
                validator: (_, valeur: number | null) =>
                  (valeur ?? 0) >
                  ((getFieldValue('MontantTTC') as number | null) ?? Infinity)
                    ? Promise.reject(new Error('Plus que le montant TTC'))
                    : Promise.resolve(),
              }),
            ]}
          >
            <InputNumber<number>
              disabled={sansTVA}
              min={0}
              precision={2}
              decimalSeparator=","
              controls={false}
              suffix="€"
              style={{ width: '100%' }}
              // Saisie à la main : le taux ne décide plus
              onChange={() => form.setFieldsValue({ Taux: undefined })}
            />
          </Form.Item>
        </Col>
      </Row>
      <p style={{ marginTop: -12 }}>
        <Typography.Text type="secondary">
          Montant HT :{' '}
          {formaterEuros((Math.round(ttc * 100) - Math.round(tva * 100)) / 100)}
          {sansTVA &&
            ". L'association est exonérée : une recette est sans TVA."}
          {!recette &&
            taux === undefined &&
            '. TVA saisie à la main, selon le justificatif.'}
        </Typography.Text>
      </p>
    </>
  );
}

/** Pièce et imputation d'un mouvement venu d'une facture ; le reste s'y corrige. */
export function FenetreClassement({
  mouvement,
  surFermeture,
  surEnregistrement,
}: {
  mouvement: Mouvement;
  surFermeture: () => void;
  surEnregistrement: () => void;
}) {
  return (
    <FenetreSaisie<Pick<Mouvement, 'CodeImputation' | 'PieceNumero'>>
      titre="Classer le mouvement"
      valeurs={mouvement}
      surFermeture={surFermeture}
      enregistrer={async (saisie) => {
        await appeler('PUT', `/caisse/${mouvement.PK_UUID}/classement`, {
          CodeImputation: saisie.CodeImputation ?? '',
          PieceNumero: saisie.PieceNumero ?? '',
        });
        surEnregistrement();
      }}
    >
      <p>
        {mouvement.Description} :{' '}
        <strong>{formaterEuros(mouvement.MontantTTC)}</strong>
        <br />
        <Typography.Text type="secondary">
          Le montant, la date et le paiement se corrigent dans la facture.
        </Typography.Text>
      </p>
      <ChampImputation />
      {REFERENCE}
    </FenetreSaisie>
  );
}
