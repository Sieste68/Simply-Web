import {
  Alert,
  App,
  Button,
  Col,
  Descriptions,
  Drawer,
  Flex,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
  Spin,
  Typography,
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { formaterTaux } from '../taux';
import type {
  FicheFacture,
  LigneFacture,
  Lien,
  MembreListe,
  TotauxFacture,
} from '../types';
import { LignesFacture } from './LignesFacture';
import { STATUT_EMISE, TYPES } from './statuts';

interface Saisie {
  MembreUUID?: string;
  Type: number;
  Lignes: LigneFacture[];
  /** Remise en % ou en euros, selon `UniteRemise`. */
  ValeurRemise: number | null;
  UniteRemise: '%' | '€';
  Remarque: string;
}

function valeurs(facture?: FicheFacture, client?: Lien): Saisie {
  const enEuros = facture && !facture.Remise && facture.RemiseCalculee > 0;
  return {
    MembreUUID: client?.PK_UUID,
    Type: facture?.Type ?? 380,
    Lignes: (facture?.Lignes ?? []).map(({ PK_UUID: _, ...ligne }) => ligne),
    ValeurRemise: enEuros ? facture.RemiseCalculee : (facture?.Remise ?? 0),
    UniteRemise: enEuros ? '€' : '%',
    Remarque: facture?.Remarque ?? '',
  };
}

/** Partie de la saisie qui fixe les totaux, au format du serveur. */
function pourCalcul({ Lignes, ValeurRemise, UniteRemise }: Saisie) {
  const remise = ValeurRemise ?? 0;
  return {
    Lignes,
    Remise: UniteRemise === '%' ? remise : 0,
    RemiseCalculee: UniteRemise === '€' ? remise : 0,
  };
}

/** Brouillon de facture ; sans `id`, création. Une facture émise s'affiche sans se modifier. */
export function FenetreFacture({
  id,
  client,
  surFermeture,
  surEnregistrement,
}: {
  id?: string;
  /** Client déjà connu (fiche du membre). */
  client?: Lien;
  surFermeture: () => void;
  surEnregistrement: () => void;
}) {
  const { modal } = App.useApp();
  const [facture, setFacture] = useState<FicheFacture>();
  const [erreur, setErreur] = useState<string>();
  const modifiee = useRef(false);

  useEffect(() => {
    if (!id) return;
    const annulation = new AbortController();
    appeler<FicheFacture>(
      'GET',
      `/factures/${id}`,
      undefined,
      annulation.signal,
    )
      .then(setFacture)
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [id]);

  const fermer = () => {
    if (!modifiee.current) {
      surFermeture();
      return;
    }

    modal.confirm({
      title: 'Abandonner les modifications ?',
      content: 'Ce que vous avez saisi ne sera pas enregistré.',
      okText: 'Abandonner',
      cancelText: 'Continuer la saisie',
      onOk: surFermeture,
    });
  };

  const titre = !id
    ? 'Nouvelle facture'
    : facture && facture.Statut >= STATUT_EMISE
      ? `${TYPES[facture.Type] ?? 'Facture'} ${facture.IDFacture}`
      : 'Brouillon de facture';

  return (
    <Drawer open size={960} title={titre} onClose={fermer}>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {id && !facture && !erreur && <Spin />}
      {(!id || facture) && (
        <Formulaire
          facture={facture}
          client={client}
          surModification={() => (modifiee.current = true)}
          surEnregistrement={() => {
            surEnregistrement();
            surFermeture();
          }}
        />
      )}
    </Drawer>
  );
}

function Formulaire({
  facture,
  client,
  surModification,
  surEnregistrement,
}: {
  facture?: FicheFacture;
  client?: Lien;
  surModification: () => void;
  surEnregistrement: () => void;
}) {
  const { message } = App.useApp();
  const [form] = Form.useForm<Saisie>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const unite = Form.useWatch('UniteRemise', form);
  const emise = facture !== undefined && facture.Statut >= STATUT_EMISE;

  const enregistrer = async (saisie: Saisie) => {
    setEnvoi(true);
    setErreur(undefined);
    const corps = {
      ...pourCalcul(saisie),
      Type: saisie.Type,
      Remarque: saisie.Remarque,
    };

    try {
      await (facture
        ? appeler('PUT', `/factures/${facture.PK_UUID}`, corps)
        : appeler('POST', '/factures', {
            ...corps,
            MembreUUID: saisie.MembreUUID,
          }));
      message.success('Brouillon enregistré');
      surEnregistrement();
    } catch (e) {
      setErreur(messageErreur(e));
      setEnvoi(false);
    }
  };

  return (
    <Form<Saisie>
      form={form}
      layout="vertical"
      requiredMark={false}
      disabled={emise}
      initialValues={valeurs(facture, client)}
      onValuesChange={surModification}
      onFinish={enregistrer}
    >
      {facture ? <Client facture={facture} /> : <ChoixClient impose={client} />}
      <Form.Item name="Type" label="Type">
        <Radio.Group
          options={(emise ? [facture.Type] : [380, 386]).map((value) => ({
            value,
            label: TYPES[value],
          }))}
        />
      </Form.Item>
      <LignesFacture surModification={surModification} />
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
          <Form.Item
            name="Remarque"
            label="Remarque"
            extra="Imprimée sur la facture."
          >
            <Input.TextArea
              autoSize={{ minRows: 2, maxRows: 8 }}
              maxLength={1000}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Totaux facture={emise ? facture : undefined} />
        </Col>
      </Row>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      {!emise && (
        <Button
          type="primary"
          htmlType="submit"
          icon={ICONES.enregistrer}
          loading={envoi}
        >
          Enregistrer le brouillon
        </Button>
      )}
    </Form>
  );
}

/** Client d'une facture enregistrée, avec ce qui lui manque pour l'émission. */
function Client({ facture }: { facture: FicheFacture }) {
  const { Adresse, Email, SIREN } = facture.Client;
  const manques = [
    !Adresse && 'adresse de facturation',
    !Email && 'adresse e-mail',
  ].filter(Boolean);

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
            children: facture.NomClient || 'Client supprimé',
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
      {facture.Statut < STATUT_EMISE && manques.length > 0 && (
        <Alert
          type="warning"
          showIcon
          title={`Il manque au client : ${manques.join(' et ')}. À compléter dans sa fiche avant d'émettre la facture.`}
          style={{ marginBottom: 16 }}
        />
      )}
    </>
  );
}

function ChoixClient({ impose }: { impose?: Lien }) {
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
        disabled={!!impose}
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

/** Totaux calculés par le serveur pendant la saisie ; ceux enregistrés si la facture est émise. */
function Totaux({ facture }: { facture?: FicheFacture }) {
  const form = Form.useFormInstance<Saisie>();
  const saisie = Form.useWatch([], form) as Saisie | undefined;
  const [totaux, setTotaux] = useState<TotauxFacture>();
  const [erreur, setErreur] = useState<string>();
  const emise = facture !== undefined;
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

  const t = facture
    ? {
        ...facture.Totaux,
        HT: facture.HT,
        TVA: facture.TVA,
        TTC: facture.TTC,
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
