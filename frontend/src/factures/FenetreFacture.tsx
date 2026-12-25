import {
  Alert,
  App,
  Button,
  Col,
  Collapse,
  Drawer,
  Flex,
  Form,
  Input,
  Radio,
  Row,
  Spin,
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import type { FicheFacture, Lien } from '../types';
import { cheminPdf, confirmerEmission } from './emission';
import { AcomptesDeduits } from './AcomptesDeduits';
import { AnnulerFacture, LiensAvoir } from './Avoir';
import { BoutonEnvoi } from './Envoi';
import { RecuCotisation } from './RecuCotisation';
import { useOptions } from '../options';
import { FenetreReglement, nommer, Reglements } from './Reglements';
import { LignesFacture } from './LignesFacture';
import {
  Actions,
  ChoixClient,
  Client,
  pourCalcul,
  RemiseEtTotaux,
  useActions,
  valeurs,
  type SaisieCommune,
} from './SaisieCommune';
import {
  STATUT_ANNULEE,
  STATUT_EMISE,
  STATUT_PAYEE,
  TYPE_AVOIR,
  TYPE_FACTURE,
  TYPES,
} from './statuts';

type Saisie = SaisieCommune & {
  Type: number;
  CodeService: string;
  NumeroEngagement: string;
};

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
  const options = useOptions();

  /** Sans changer `version` : une saisie en cours dans le formulaire est gardée. */
  const changerReglements = (aJour: FicheFacture) => {
    setFacture(aJour);
    surEnregistrement();
  };

  const reglements = facture && (
    <Reglements facture={facture} surChangement={changerReglements} />
  );
  const deductions = facture && (
    <AcomptesDeduits
      facture={facture}
      surChangement={changerReglements}
      surOuverture={setId}
    />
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
            {facture.NomClient && (
              <BoutonEnvoi
                genre="factures"
                id={facture.PK_UUID}
                titre={titre}
              />
            )}
            {facture.Type === TYPE_FACTURE &&
              facture.Statut === STATUT_PAYEE &&
              options?.DonActif && <RecuCotisation facture={facture.PK_UUID} />}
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
          {deductions}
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
      {!emise && facture && <div style={{ marginTop: 32 }}>{deductions}</div>}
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
  const emise = facture !== undefined && facture.Statut >= STATUT_EMISE;

  const enregistrer = (saisie: Saisie) => {
    const corps = {
      ...pourCalcul(saisie),
      Type: saisie.Type,
      Remarque: saisie.Remarque,
      CodeService: saisie.CodeService,
      NumeroEngagement: saisie.NumeroEngagement,
    };

    return facture
      ? appeler<FicheFacture>('PUT', `/factures/${facture.PK_UUID}`, corps)
      : appeler<FicheFacture>('POST', '/factures', {
          ...corps,
          MembreUUID: saisie.MembreUUID,
        });
  };

  const { erreur, envoi, executer, lireSaisie, apercu } = useActions(form);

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
      initialValues={{
        ...valeurs(facture, client),
        Type: facture?.Type ?? 380,
        CodeService: facture?.CodeService ?? '',
        NumeroEngagement: facture?.NumeroEngagement ?? '',
      }}
      onValuesChange={surModification}
      onFinish={(saisie) =>
        executer('brouillon', async () => {
          await enregistrer(saisie);
          surEnregistrement();
        })
      }
    >
      {facture ? (
        <Client
          fiche={facture}
          manques={[
            !facture.Client.Adresse && 'adresse de facturation',
            !facture.Client.Email && 'adresse e-mail',
          ]}
          avant="d'émettre la facture"
        />
      ) : (
        <ChoixClient impose={client} />
      )}
      <Form.Item name="Type" label="Type">
        <Radio.Group
          options={(emise ? [facture.Type] : [380, 386]).map((value) => ({
            value,
            label: TYPES[value],
          }))}
        />
      </Form.Item>
      <AcheteurPublic
        renseigne={!!(facture?.CodeService || facture?.NumeroEngagement)}
      />
      <LignesFacture
        document="facture"
        figees={emise}
        surModification={surModification}
      />
      <RemiseEtTotaux
        fiche={emise ? facture : undefined}
        remarque="Imprimée sur la facture."
      />
      <Actions
        erreur={erreur}
        envoi={envoi}
        emettre={emise ? undefined : emettre}
        texte="Émettre la facture"
        apercu={() =>
          void apercu(async (saisie) => {
            const enregistree = await enregistrer(saisie);
            return {
              chemin: cheminPdf(enregistree.PK_UUID),
              ensuite: () => surActualisation(enregistree),
            };
          })
        }
      />
    </Form>
  );
}

/** Code service et n° d'engagement d'un organisme public (Chorus Pro) ; repliés s'ils sont vides. */
function AcheteurPublic({ renseigne }: { renseigne: boolean }) {
  return (
    <Collapse
      size="small"
      style={{ marginBottom: 16 }}
      defaultActiveKey={renseigne ? ['public'] : []}
      items={[
        {
          key: 'public',
          label: 'Organisme public (Chorus Pro)',
          forceRender: true,
          children: (
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="CodeService"
                  label="Code service"
                  extra="Donné par l'organisme, s'il l'exige."
                  style={{ marginBottom: 0 }}
                >
                  <Input maxLength={100} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="NumeroEngagement"
                  label="Numéro d'engagement"
                  extra="Ou numéro du bon de commande."
                  style={{ marginBottom: 0 }}
                >
                  <Input maxLength={50} />
                </Form.Item>
              </Col>
            </Row>
          ),
        },
      ]}
    />
  );
}
