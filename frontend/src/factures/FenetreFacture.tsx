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
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import { formaterTaux } from '../taux';
import type { FicheFacture, Lien, MembreListe, TotauxFacture } from '../types';
import { cheminPdf, confirmerEmission } from './emission';
import { AnnulerFacture, LiensAvoir } from './Avoir';
import { FenetreReglement, nommer, Reglements } from './Reglements';
import { LignesFacture, type LigneSaisie } from './LignesFacture';
import {
  STATUT_ANNULEE,
  STATUT_EMISE,
  STATUT_PAYEE,
  TYPE_AVOIR,
  TYPES,
} from './statuts';

interface Saisie {
  MembreUUID?: string;
  Type: number;
  Lignes: LigneSaisie[];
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
    Lignes: (facture?.Lignes ?? []).map(
      ({ PK_UUID: _, TauxTVA, MotifTVA, ...ligne }) => ({
        ...ligne,
        TVA: { TauxTVA, MotifTVA },
      }),
    ),
    ValeurRemise: enEuros ? facture.RemiseCalculee : (facture?.Remise ?? 0),
    UniteRemise: enEuros ? '€' : '%',
    Remarque: facture?.Remarque ?? '',
  };
}

/** Partie de la saisie qui fixe les totaux, au format du serveur. */
function pourCalcul({ Lignes, ValeurRemise, UniteRemise }: Saisie) {
  const remise = ValeurRemise ?? 0;
  return {
    Lignes: Lignes.map(({ TVA: tva, ...ligne }) => ({ ...ligne, ...tva })),
    Remise: UniteRemise === '%' ? remise : 0,
    RemiseCalculee: UniteRemise === '€' ? remise : 0,
  };
}

/** Brouillon de facture ; sans `id`, création. Une facture émise s'affiche sans se modifier. */
export function FenetreFacture({
  id: idInitial,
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
  const { message, modal } = App.useApp();
  /** Change en passant d'une facture à son avoir, ou l'inverse. */
  const [id, setId] = useState(idInitial);
  const [facture, setFacture] = useState<FicheFacture>();
  // Change à chaque enregistrement : le formulaire repart des valeurs du serveur
  const [version, setVersion] = useState(0);
  const [erreur, setErreur] = useState<string>();
  /** Fenêtre d'ajout d'un règlement ou d'un acompte. */
  const [ajout, setAjout] = useState(false);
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
      .then((lue) => {
        setFacture(lue);
        setVersion((v) => v + 1);
      })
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

  /** Affiche la facture telle qu'enregistrée, et met la liste à jour. */
  const actualiser = (enregistree: FicheFacture) => {
    modifiee.current = false;
    setFacture(enregistree);
    setVersion((v) => v + 1);
    surEnregistrement();
  };

  const emise = facture !== undefined && facture.Statut >= STATUT_EMISE;

  /** Sans changer `version` : une saisie en cours dans le formulaire est gardée. */
  const changerReglements = (aJour: FicheFacture) => {
    setFacture(aJour);
    surEnregistrement();
  };

  const reglements = facture && (
    <Reglements facture={facture} surChangement={changerReglements} />
  );

  const titre =
    !id && !facture
      ? 'Nouvelle facture'
      : emise
        ? `${TYPES[facture.Type] ?? 'Facture'} ${facture.IDFacture}`
        : 'Brouillon de facture';

  return (
    <Drawer
      open
      size={960}
      title={titre}
      onClose={fermer}
      extra={
        facture &&
        facture.Statut < STATUT_PAYEE && (
          <Button
            type={emise ? 'primary' : 'default'}
            icon={ICONES.reglement}
            onClick={() => setAjout(true)}
          >
            Ajouter un {nommer(facture)}
          </Button>
        )
      }
    >
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {id && !facture && !erreur && <Spin />}
      {emise && (
        <>
          <LiensAvoir
            facture={facture}
            surOuverture={setId}
            surRefaite={(brouillon) => {
              setId(brouillon.PK_UUID);
              actualiser(brouillon);
            }}
          />
          <Flex gap={8} wrap style={{ marginBottom: 24 }}>
            <Button
              icon={ICONES.pdf}
              href={cheminPdf(facture.PK_UUID)}
              target="_blank"
            >
              Ouvrir le PDF
            </Button>
            {facture.Type !== TYPE_AVOIR && facture.Statut < STATUT_ANNULEE && (
              <AnnulerFacture
                facture={facture}
                surAnnulation={(avoir) => {
                  setId(avoir.PK_UUID);
                  actualiser(avoir);
                }}
              />
            )}
          </Flex>
          {/* Rien à montrer s'il n'y a rien à rembourser */}
          {(facture.Type !== TYPE_AVOIR ||
            facture.Reste > 0 ||
            facture.Reglements.length > 0) &&
            reglements}
        </>
      )}
      {(!id || facture) && (
        <Formulaire
          key={version}
          facture={facture}
          client={client}
          surModification={() => (modifiee.current = true)}
          surActualisation={actualiser}
          surEnregistrement={() => {
            message.success('Brouillon enregistré');
            surEnregistrement();
            surFermeture();
          }}
        />
      )}
      {!emise && reglements}
      {ajout && facture && (
        <FenetreReglement
          facture={facture}
          surFermeture={() => setAjout(false)}
          surChangement={(aJour) => {
            changerReglements(aJour);
            message.success(
              `${nommer(facture).replace(/^./, (c) => c.toUpperCase())} enregistré`,
            );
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
  surActualisation,
  surEnregistrement,
}: {
  facture?: FicheFacture;
  client?: Lien;
  surModification: () => void;
  /** Facture enregistrée ou émise, la fenêtre restant ouverte. */
  surActualisation: (facture: FicheFacture) => void;
  surEnregistrement: () => void;
}) {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<Saisie>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState<'brouillon' | 'pdf' | 'emission'>();
  const unite = Form.useWatch('UniteRemise', form);
  const emise = facture !== undefined && facture.Statut >= STATUT_EMISE;

  const enregistrer = (saisie: Saisie) => {
    const corps = {
      ...pourCalcul(saisie),
      Type: saisie.Type,
      Remarque: saisie.Remarque,
    };

    return facture
      ? appeler<FicheFacture>('PUT', `/factures/${facture.PK_UUID}`, corps)
      : appeler<FicheFacture>('POST', '/factures', {
          ...corps,
          MembreUUID: saisie.MembreUUID,
        });
  };

  /** Une seule action à la fois ; son erreur s'affiche au-dessus des boutons. */
  const executer = async (
    action: NonNullable<typeof envoi>,
    fonction: () => Promise<void>,
  ) => {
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

  const apercu = async () => {
    // Onglet ouvert pendant le clic : ouvert plus tard, le navigateur le bloquerait
    const onglet = window.open('', '_blank');
    await executer('pdf', async () => {
      try {
        const saisie = await lireSaisie();
        if (!saisie) {
          onglet?.close();
          return;
        }

        // Toujours enregistré : la TVA suit ainsi le régime actuel
        const enregistree = await enregistrer(saisie);
        if (onglet) onglet.location.href = cheminPdf(enregistree.PK_UUID);
        else message.warning("Le navigateur a bloqué l'ouverture du PDF");
        surActualisation(enregistree);
      } catch (e) {
        onglet?.close();
        throw e;
      }
    });
  };

  const emettre = () =>
    executer('emission', async () => {
      const saisie = await lireSaisie();
      if (!saisie) return;
      // Toujours enregistré : la TVA suit ainsi le régime actuel
      const enregistree = await enregistrer(saisie);
      const emise = await confirmerEmission(modal, enregistree);
      if (emise) message.success(`Facture ${emise.IDFacture} émise`);
      surActualisation(emise ?? enregistree);
    });

  return (
    <Form<Saisie>
      form={form}
      layout="vertical"
      requiredMark={false}
      disabled={emise}
      initialValues={valeurs(facture, client)}
      onValuesChange={surModification}
      onFinish={(saisie) =>
        executer('brouillon', async () => {
          await enregistrer(saisie);
          surEnregistrement();
        })
      }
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
      <LignesFacture figees={emise} surModification={surModification} />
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
          style={{ marginBottom: 16, whiteSpace: 'pre-line' }}
        />
      )}
      {!emise && (
        <Flex gap={8} wrap>
          <Button
            type="primary"
            htmlType="submit"
            icon={ICONES.enregistrer}
            loading={envoi === 'brouillon'}
            disabled={envoi && envoi !== 'brouillon'}
          >
            Enregistrer le brouillon
          </Button>
          <Button
            icon={ICONES.pdf}
            loading={envoi === 'pdf'}
            disabled={envoi && envoi !== 'pdf'}
            onClick={apercu}
          >
            Aperçu PDF
          </Button>
          <Button
            icon={ICONES.emettre}
            loading={envoi === 'emission'}
            disabled={envoi && envoi !== 'emission'}
            onClick={emettre}
          >
            Émettre la facture
          </Button>
        </Flex>
      )}
    </Form>
  );
}

/** Client d'une facture enregistrée, avec ce qui lui manque pour l'émission. */
function Client({ facture }: { facture: FicheFacture }) {
  const { Adresse, Email, SIREN } = facture.Client;

  // Émise : la fiche du client a pu changer depuis, seul le PDF fait foi
  if (facture.Statut >= STATUT_EMISE) {
    return (
      <Descriptions
        size="small"
        column={{ xs: 1, md: 2 }}
        style={{ marginBottom: 16 }}
        items={[
          {
            key: 'client',
            label: 'Client',
            children: facture.NomClient || 'Client supprimé (nom dans le PDF)',
          },
          {
            key: 'date',
            label: "Date d'émission",
            children: dateFr(facture.DateEmission),
          },
        ]}
      />
    );
  }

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
            children: facture.NomClient,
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
      {manques.length > 0 && (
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
