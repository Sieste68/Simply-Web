import {
  Alert,
  App,
  Button,
  ConfigProvider,
  Drawer,
  Flex,
  Form,
  Spin,
} from 'antd';
import dayjs from 'dayjs';
import { useCallback, useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampDate } from '../dates';
import { AcheteurPublic } from '../factures/AcheteurPublic';
import { BoutonEnvoi } from '../factures/Envoi';
import { LignesFacture } from '../factures/LignesFacture';
import {
  Actions,
  ChoixClient,
  Client,
  pourCalcul,
  RemiseEtTotaux,
  useActions,
  valeurs,
  type SaisieCommune,
} from '../factures/SaisieCommune';
import { STATUT_EMISE } from '../factures/statuts';
import { ICONES } from '../icones';
import { useFicheVerrouillee } from '../verrou';
import { useOptions } from '../options';
import type { FicheDevis, Lien } from '../types';
import {
  cheminPdf,
  confirmerEmission,
  STATUT_ACCEPTE,
  STATUT_EMIS,
  StatutDevis,
  useReponse,
} from './devis';

type Saisie = SaisieCommune & {
  ValidTo: string;
  CodeService: string;
  NumeroEngagement: string;
};

/** Brouillon de devis ; sans `id`, création. Un devis émis s'affiche sans se modifier. */
export function FenetreDevis({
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
  /** Change en passant d'un devis à sa copie. */
  const [id, setId] = useState(idInitial);
  const [devis, setDevis] = useState<FicheDevis>();
  // Change à chaque enregistrement : le formulaire repart des valeurs du serveur
  const [version, setVersion] = useState(0);
  const [erreur, setErreur] = useState<string>();
  const [copie, setCopie] = useState(false);
  const modifie = useRef(false);
  const options = useOptions();

  const afficher = useCallback((lu: FicheDevis) => {
    modifie.current = false;
    setId(lu.PK_UUID);
    setDevis(lu);
    setVersion((v) => v + 1);
  }, []);

  const relire = useCallback(
    async (idLu: string, signal?: AbortSignal) => {
      try {
        afficher(
          await appeler<FicheDevis>('GET', `/devis/${idLu}`, undefined, signal),
        );
      } catch (e) {
        if (!signal?.aborted) setErreur(messageErreur(e));
      }
    },
    [afficher],
  );

  useEffect(() => {
    if (!idInitial) return;
    const annulation = new AbortController();
    void relire(idInitial, annulation.signal);
    return () => annulation.abort();
  }, [idInitial, relire]);

  const { accepter, refuser, ouvrirFacture, fenetre } = useReponse(() => {
    if (id) void relire(id);
    surEnregistrement();
  });

  // Devis ouvert ailleurs : consultable, pas modifiable
  const verrou = useFicheVerrouillee('Devis', id, async () => {
    if (id) await relire(id);
  });

  const fermer = () => {
    if (!modifie.current) {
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

  const actualiser = (enregistre: FicheDevis) => {
    afficher(enregistre);
    surEnregistrement();
  };

  const dupliquer = async () => {
    setCopie(true);

    try {
      actualiser(await appeler<FicheDevis>('POST', `/devis/${id}/duplication`));
      message.success('Copie créée : nouveau brouillon de devis');
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setCopie(false);
    }
  };

  const emis = devis !== undefined && devis.Statut >= STATUT_EMIS;
  const titre = !devis
    ? id
      ? 'Devis'
      : 'Nouveau devis'
    : emis
      ? `Devis ${devis.IDDevis}`
      : 'Brouillon de devis';

  return (
    <Drawer
      open
      size={960}
      title={titre}
      onClose={fermer}
      extra={
        verrou.libre &&
        devis?.Statut === STATUT_EMIS && (
          <Flex gap={8} wrap>
            {devis.NomClient && (
              <Button
                type="primary"
                icon={ICONES.present}
                onClick={() => accepter(devis)}
              >
                Accepté
              </Button>
            )}
            <Button danger icon={ICONES.absent} onClick={() => refuser(devis)}>
              Refusé
            </Button>
          </Flex>
        )
      }
    >
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {!(id ? devis : options) && !erreur && <Spin />}
      {devis && verrou.bandeau}
      <ConfigProvider componentDisabled={!verrou.libre}>
        {emis && (
          <>
            <Flex gap={8} wrap align="center" style={{ marginBottom: 16 }}>
              <StatutDevis devis={devis} />
              <Button
                icon={ICONES.pdf}
                href={cheminPdf(devis.PK_UUID)}
                target="_blank"
                // Consultation : permis même si le devis est ouvert ailleurs
                disabled={false}
              >
                Ouvrir le PDF
              </Button>
              {devis.NomClient && (
                <BoutonEnvoi genre="devis" id={devis.PK_UUID} titre={titre} />
              )}
              {devis.NomClient && (
                <Button
                  icon={ICONES.dupliquer}
                  loading={copie}
                  onClick={() => void dupliquer()}
                >
                  Dupliquer
                </Button>
              )}
            </Flex>
            {devis.Statut === STATUT_ACCEPTE && (
              <FactureDuDevis
                devis={devis}
                surOuverture={ouvrirFacture}
                surCreation={() => accepter(devis)}
              />
            )}
          </>
        )}
        {(id ? devis : options) && (
          <Formulaire
            key={version}
            devis={devis}
            client={client}
            validite={dayjs()
              .add(options?.DevisValiditeMois ?? 3, 'month')
              .format('YYYY-MM-DD')}
            surModification={() => (modifie.current = true)}
            surActualisation={actualiser}
            surEnregistrement={() => {
              message.success('Brouillon enregistré');
              surEnregistrement();
              surFermeture();
            }}
          />
        )}
      </ConfigProvider>
      {fenetre}
    </Drawer>
  );
}

/** Devis accepté : sa facture, ou de quoi la refaire si le brouillon a été supprimé. */
function FactureDuDevis({
  devis: { Facture, NomClient },
  surOuverture,
  surCreation,
}: {
  devis: FicheDevis;
  surOuverture: (id: string) => void;
  surCreation: () => void;
}) {
  return (
    <Alert
      type={Facture ? 'info' : 'warning'}
      showIcon
      style={{ marginBottom: 16 }}
      title={
        Facture
          ? Facture.Statut >= STATUT_EMISE
            ? `Facturé : facture ${Facture.IDFacture}.`
            : 'Accepté : la facture est en brouillon.'
          : "Accepté, mais aucune facture n'existe pour ce devis."
      }
      action={
        Facture ? (
          <Button size="small" onClick={() => surOuverture(Facture.PK_UUID)}>
            Voir la facture
          </Button>
        ) : (
          NomClient && (
            <Button size="small" onClick={surCreation}>
              Créer la facture
            </Button>
          )
        )
      }
    />
  );
}

function Formulaire({
  devis,
  client,
  validite,
  surModification,
  surActualisation,
  surEnregistrement,
}: {
  devis?: FicheDevis;
  client?: Lien;
  /** Date proposée pour un nouveau devis. */
  validite: string;
  surModification: () => void;
  /** Devis enregistré ou émis, la fenêtre restant ouverte. */
  surActualisation: (devis: FicheDevis) => void;
  surEnregistrement: () => void;
}) {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<Saisie>();
  const { erreur, envoi, executer, lireSaisie, apercu } = useActions(form);
  const emis = devis !== undefined && devis.Statut >= STATUT_EMIS;

  const enregistrer = (saisie: Saisie) => {
    const corps = {
      ...pourCalcul(saisie),
      ValidTo: saisie.ValidTo,
      Remarque: saisie.Remarque,
      CodeService: saisie.CodeService,
      NumeroEngagement: saisie.NumeroEngagement,
    };

    return devis
      ? appeler<FicheDevis>('PUT', `/devis/${devis.PK_UUID}`, corps)
      : appeler<FicheDevis>('POST', '/devis', {
          ...corps,
          MembreUUID: saisie.MembreUUID,
        });
  };

  const emettre = () =>
    executer('emission', async () => {
      const saisie = await lireSaisie();
      if (!saisie) return;
      // Toujours enregistré : la TVA suit ainsi le régime actuel
      const enregistre = await enregistrer(saisie);
      const definitif = await confirmerEmission(modal, enregistre);
      if (definitif) message.success(`Devis ${definitif.IDDevis} émis`);
      surActualisation(definitif ?? enregistre);
    });

  return (
    <Form<Saisie>
      form={form}
      layout="vertical"
      requiredMark={false}
      disabled={emis || undefined}
      initialValues={{
        ...valeurs(devis, client),
        ValidTo: devis?.ValidTo ?? validite,
        CodeService: devis?.CodeService ?? '',
        NumeroEngagement: devis?.NumeroEngagement ?? '',
      }}
      onValuesChange={surModification}
      onFinish={(saisie) =>
        executer('brouillon', async () => {
          await enregistrer(saisie);
          surEnregistrement();
        })
      }
    >
      {devis ? (
        <Client
          fiche={devis}
          manques={[!devis.Client.Adresse && 'adresse de facturation']}
          avant="d'émettre le devis"
        />
      ) : (
        <ChoixClient impose={client} />
      )}
      <ChampDate
        name="ValidTo"
        label="Valable jusqu'au"
        futurPermis
        style={{ maxWidth: 180 }}
        rules={[
          { required: true, message: 'Indiquez la date de fin de validité' },
        ]}
      />
      <AcheteurPublic
        renseigne={!!(devis?.CodeService || devis?.NumeroEngagement)}
        devis
      />
      <LignesFacture
        document="devis"
        figees={emis}
        surModification={surModification}
      />
      <RemiseEtTotaux
        fiche={emis ? devis : undefined}
        remarque="Imprimée sur le devis."
      />
      <Actions
        erreur={erreur}
        envoi={envoi}
        emettre={emis ? undefined : emettre}
        texte="Émettre le devis"
        apercu={() =>
          void apercu(async (saisie) => {
            const enregistre = await enregistrer(saisie);
            return {
              chemin: cheminPdf(enregistre.PK_UUID),
              ensuite: () => surActualisation(enregistre),
            };
          })
        }
      />
    </Form>
  );
}
