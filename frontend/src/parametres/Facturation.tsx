import {
  Alert,
  App,
  Button,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Radio,
  Row,
  Select,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampDate } from '../dates';
import { ICONES } from '../icones';
import { formaterTaux, MOTIFS_EXONERATION } from '../taux';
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
  MotifExoneration: string;
  TauxTVA: number[];
  TauxTVADefaut: number;
  SoldeDepart: number;
  DateSoldeDepart: string | null;
}

/** Codes des virements : l'IBAN sera exigé à l'émission d'une facture. */
const VIREMENTS = ['30', '58'];

export function Facturation() {
  const { message } = App.useApp();
  // Change à chaque enregistrement : relit ce qui est à revoir
  const [version, setVersion] = useState(0);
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
      surEnregistrement={() => setVersion((v) => v + 1)}
      lire={(reponse) => {
        const fiche = reponse as Saisie;
        return {
          ...fiche,
          IBAN: fiche.IBAN.replace(/(.{4})(?=.)/g, '$1 '),
          DateSoldeDepart: fiche.DateSoldeDepart || null,
        };
      }}
      preparer={(saisie) => ({
        ...saisie,
        SoldeDepart: saisie.SoldeDepart ?? 0,
        DateSoldeDepart: saisie.DateSoldeDepart ?? '',
      })}
    >
      {() => (
        <>
          <Form.Item
            name="ExonerationTVA"
            label="Régime de TVA"
            extra="Le logiciel applique votre choix sans pouvoir dire si une activité a droit à l'exonération : en cas de doute, demandez à un comptable ou au service des impôts."
          >
            <Radio.Group
              orientation="vertical"
              options={[
                { value: 'aucune', label: 'Tout est soumis à la TVA' },
                {
                  value: '293B',
                  label: 'Franchise en base (article 293 B du CGI)',
                },
                {
                  value: '261',
                  label: 'Tout est exonéré (article 261 du CGI)',
                },
                {
                  value: 'mixte',
                  label:
                    "Mixte : certaines activités sont taxées, d'autres exonérées (choix sur chaque activité)",
                },
              ]}
            />
          </Form.Item>
          <MotifUnique />
          <TVAARevoir version={version} />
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
          <Typography.Title level={2} style={{ fontSize: 16 }}>
            Solde de départ de la caisse
          </Typography.Title>
          <Typography.Paragraph type="secondary">
            Argent disponible (banque et espèces réunies) au début d'un jour
            choisi. La caisse affiche alors le solde du jour : ce montant, plus
            les recettes, moins les dépenses enregistrées depuis ce jour-là
            (compris). Laissez la date vide pour ne pas afficher de solde.
          </Typography.Paragraph>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <ChampDate name="DateSoldeDepart" label="Au début du" />
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="SoldeDepart"
                label="Solde de départ"
                extra="Négatif en cas de découvert."
              >
                <InputNumber<number>
                  precision={2}
                  decimalSeparator=","
                  min={-999999999.99}
                  max={999999999.99}
                  suffix="€"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>
        </>
      )}
    </Formulaire>
  );
}

/** Motif de l'exonération quand elle vaut pour tout ; gardé, mais masqué, dans les autres régimes. */
function MotifUnique() {
  const form = Form.useFormInstance<Saisie>();
  return (
    <Form.Item
      name="MotifExoneration"
      label="Motif de l'exonération"
      hidden={Form.useWatch('ExonerationTVA', form) !== '261'}
    >
      <Radio.Group
        orientation="vertical"
        options={MOTIFS_EXONERATION.map(({ value, label }) => ({
          value,
          label,
        }))}
      />
    </Form.Item>
  );
}

/** Après un changement de régime : ce qui ne peut plus être facturé tel quel. */
function TVAARevoir({ version }: { version: number }) {
  const { message } = App.useApp();
  const [aRevoir, setARevoir] = useState<{
    Activites: string[];
    Brouillons: number;
    Devis: number;
  }>();

  useEffect(() => {
    appeler<{ Activites: string[]; Brouillons: number; Devis: number }>(
      'GET',
      '/factures/tva-a-revoir',
    )
      .then((lu) => {
        setARevoir(lu);

        // Enregistré depuis le bas de la page : l'alerte ci-dessous n'est pas visible
        if (
          version > 0 &&
          (lu.Activites.length > 0 || lu.Brouillons > 0 || lu.Devis > 0)
        ) {
          message.warning(
            'Des activités ou des brouillons ont une TVA à revoir : voir en haut de cette page',
            6,
          );
        }
      })
      .catch(() => undefined); // Simple aide : l'émission fait le même contrôle
  }, [version, message]);

  const { Activites = [], Brouillons = 0, Devis = 0 } = aRevoir ?? {};
  const codes = Activites.slice(0, 20).join(', ');
  const autres = Activites.length - 20;

  return (
    (Activites.length > 0 || Brouillons > 0 || Devis > 0) && (
      <Alert
        type="warning"
        showIcon
        title="TVA à 0 % sans motif : à revoir avant de facturer"
        description={
          <>
            {codes && (
              <div>
                Activités : {codes}
                {autres > 0 && ` et ${autres} autres`}
              </div>
            )}
            {Brouillons > 0 && <div>Brouillons de factures : {Brouillons}</div>}
            {Devis > 0 && <div>Brouillons de devis : {Devis}</div>}
          </>
        }
        style={{ marginBottom: 24 }}
      />
    )
  );
}

/** Taux proposés pour les activités, et celui d'une nouvelle activité. */
function TauxTVA() {
  const form = Form.useFormInstance<Saisie>();
  const taux = (Form.useWatch('TauxTVA', form) ?? []).filter(
    (t): t is number => typeof t === 'number',
  );
  const exoneree = ['293B', '261'].includes(
    Form.useWatch('ExonerationTVA', form),
  );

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
                  <Popconfirm
                    title="Retirer ce taux ?"
                    description="Il ne sera plus proposé ; les activités et factures qui l'utilisent ne changent pas."
                    okText="Retirer"
                    okButtonProps={{ danger: true }}
                    disabled={lignes.length === 1 || undefined}
                    onConfirm={() => remove(name)}
                  >
                    <Button
                      icon={ICONES.supprimer}
                      aria-label={`Retirer le taux ${name + 1}`}
                      title="Retirer ce taux"
                      disabled={lignes.length === 1 || undefined}
                    />
                  </Popconfirm>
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
