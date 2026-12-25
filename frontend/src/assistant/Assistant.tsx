import { Alert, App, Button, Flex, Modal, Spin, Steps, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { appeler, ErreurApi, messageErreur } from '../api';
import { ICONES } from '../icones';
import { Association } from '../parametres/Association';
import { Facturation } from '../parametres/Facturation';
import { Images } from '../parametres/Images';
import { Messagerie } from '../parametres/Messagerie';
import { Options } from '../parametres/Options';
import { Sauvegardes } from '../parametres/Sauvegardes';
import type { Utilisateur } from '../types';
import { OUVRIR_ASSISTANT, SuiviSaisie } from './suivi';

type EtatAssistant = 'en-cours' | 'termine' | 'ecarte';

interface EtatPublic {
  AOuvrir: boolean;
  Etat: EtatAssistant | null;
}

/** Rang de l'étape Association : le nom de l'association est obligatoire pour aller au-delà. */
const ETAPE_ASSOCIATION = 1;

/** Nom enregistré (pas celui en cours de saisie) ; vide si la lecture échoue. */
const nomEnregistre = () =>
  appeler<{ Nom: string }>('GET', '/parametres/association')
    .then((a) => a.Nom.trim())
    .catch(() => '');

interface Etape {
  titre: string;
  contenu: ReactNode;
}

/**
 * Assistant de première ouverture (backend/docs/ANALYSE_ASSISTANT.md) : les écrans des Paramètres, étape par étape.
 * Ouvert à la connexion d'un administrateur tant qu'il est en cours ; fermé par la croix, il revient à la connexion
 * suivante.
 */
export function Assistant({
  utilisateur,
  surFermeture,
}: {
  utilisateur: Utilisateur;
  /** Les options (modules) ont pu changer : le menu se relit. */
  surFermeture: () => void;
}) {
  const { message, modal } = App.useApp();
  const [ouvert, setOuvert] = useState(false);
  const [etape, setEtape] = useState(0);
  const [modifie, setModifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    if (!utilisateur.Administrateur) return;
    let actif = true;
    appeler<EtatPublic>('GET', '/assistant')
      .then((etat) => actif && etat.AOuvrir && setOuvert(true))
      .catch(() => undefined); // Sans réponse : pas d'assistant, rien ne bloque
    const ouvrir = () => {
      setEtape(0);
      setOuvert(true);
    };
    window.addEventListener(OUVRIR_ASSISTANT, ouvrir);
    return () => {
      actif = false;
      window.removeEventListener(OUVRIR_ASSISTANT, ouvrir);
    };
  }, [utilisateur.Administrateur]);

  const fermer = useCallback(() => {
    setOuvert(false);
    setModifie(false);
    surFermeture();
  }, [surFermeture]);

  /** Change d'étape (ou ferme), après confirmation si une saisie n'est pas enregistrée. */
  const quitterEtape = (suite: () => void) => {
    if (!modifie) {
      suite();
      return;
    }
    modal.confirm({
      title: 'Modifications non enregistrées',
      content:
        'Cette étape a des modifications qui ne sont pas enregistrées. Continuer sans les enregistrer ?',
      okText: 'Continuer sans enregistrer',
      cancelText: 'Rester sur l’étape',
      onOk: () => {
        setModifie(false);
        suite();
      },
    });
  };

  const aller = (numero: number) =>
    quitterEtape(() => {
      setModifie(false);

      if (numero <= ETAPE_ASSOCIATION) {
        setEtape(numero);
        return;
      }

      void nomEnregistre().then((nom) => {
        if (nom) {
          setEtape(numero);
        } else {
          message.warning(
            'Le nom de l’association est obligatoire : saisissez-le et enregistrez-le.',
          );
          setEtape(ETAPE_ASSOCIATION);
        }
      });
    });

  const changerEtat = (Etat: EtatAssistant, avis: string) =>
    quitterEtape(() => {
      setEnvoi(true);
      appeler('PUT', '/assistant', { Etat })
        .then(() => {
          message.success(avis);
          fermer();
        })
        .catch((e: unknown) => {
          message.error(messageErreur(e));
          // Nom de l'association absent : retour à son étape
          if (e instanceof ErreurApi && e.statut === 409) {
            setEtape(ETAPE_ASSOCIATION);
          }
        })
        .finally(() => setEnvoi(false));
    });

  const etapes: Etape[] = [
    { titre: 'Bienvenue', contenu: <Bienvenue /> },
    {
      titre: 'Association',
      contenu: (
        <Section texte="Le nom de l'association est obligatoire. Adresse et identifiants : ils figurent sur les factures, les devis et les reçus fiscaux.">
          <Association />
        </Section>
      ),
    },
    {
      titre: 'Logo',
      contenu: (
        <Section texte="Facultatif : le logo est imprimé en tête des factures, des devis et des feuilles. L'image du RIB s'ajoute aux factures payables par virement.">
          <Images />
        </Section>
      ),
    },
    {
      titre: 'Facturation',
      contenu: (
        <Section texte="Banque et IBAN (paiements par virement), régime de TVA de l'association et mentions des factures.">
          <Facturation />
        </Section>
      ),
    },
    {
      titre: 'Modules',
      contenu: (
        <Section texte="Choisissez les rubriques utiles à l'association (dons, devis, bureau, post-it) et le premier mois de la saison de gestion.">
          <Options />
        </Section>
      ),
    },
    {
      titre: 'Messagerie',
      contenu: (
        <Section texte="Facultatif, mais nécessaire pour envoyer factures, reçus et convocations par e-mail, et pour le mot de passe oublié.">
          <Messagerie email={utilisateur.Email} />
        </Section>
      ),
    },
    {
      titre: 'Sauvegardes',
      contenu: (
        <Section texte="Choisissez la phrase secrète des sauvegardes : sans elle, aucune sauvegarde automatique n'est faite. Notez-la en lieu sûr : perdue, les sauvegardes sont illisibles.">
          <Sauvegardes />
        </Section>
      ),
    },
    { titre: 'Fin', contenu: <Fin /> },
  ];
  const derniere = etape === etapes.length - 1;

  return (
    <Modal
      open={ouvert}
      title="Premiers pas avec Simply Asso Web"
      width={980}
      mask={{ closable: false }}
      keyboard={false}
      destroyOnHidden
      onCancel={() => quitterEtape(fermer)}
      footer={
        <Flex justify="space-between" wrap gap={8}>
          <Button
            disabled={envoi}
            onClick={() =>
              changerEtat(
                'ecarte',
                'Assistant fermé. Il se relance depuis Paramètres, Version.',
              )
            }
          >
            Ne plus afficher
          </Button>
          <Flex gap={8}>
            {etape > 0 && (
              <Button icon={ICONES.retour} onClick={() => aller(etape - 1)}>
                Précédent
              </Button>
            )}
            {derniere ? (
              <Button
                type="primary"
                icon={ICONES.present}
                loading={envoi}
                onClick={() =>
                  changerEtat(
                    'termine',
                    'Assistant terminé. Tout reste modifiable dans Paramètres.',
                  )
                }
              >
                Terminer
              </Button>
            ) : (
              <Button type="primary" onClick={() => aller(etape + 1)}>
                {etape === 0 ? 'Commencer' : 'Suivant'}
              </Button>
            )}
          </Flex>
        </Flex>
      }
    >
      <Steps
        size="small"
        current={etape}
        onChange={aller}
        items={etapes.map((e) => ({ title: e.titre }))}
        style={{ marginBottom: 24 }}
        responsive
      />
      <SuiviSaisie.Provider value={setModifie}>
        <div style={{ minHeight: 320 }}>{etapes[etape].contenu}</div>
      </SuiviSaisie.Provider>
    </Modal>
  );
}

function Section({ texte, children }: { texte: string; children: ReactNode }) {
  return (
    <>
      <Typography.Paragraph type="secondary">{texte}</Typography.Paragraph>
      {children}
    </>
  );
}

function Bienvenue() {
  return (
    <Flex vertical gap={8} style={{ maxWidth: 680 }}>
      <Typography.Paragraph>
        Cet assistant vous guide dans les premiers réglages de Simply Asso Web :
        l’association, son logo, la facturation, les rubriques utiles, la
        messagerie et les sauvegardes.
      </Typography.Paragraph>
      <Typography.Paragraph>
        Chaque étape s’enregistre avec son bouton <b>Enregistrer</b>. Seul le
        nom de l’association est obligatoire : passez les étapes qui ne vous
        concernent pas encore. Tout reste modifiable à tout moment dans{' '}
        <b>Paramètres</b>.
      </Typography.Paragraph>
      <Typography.Paragraph type="secondary">
        Fermé par la croix, l’assistant revient à votre prochaine connexion. «
        Ne plus afficher » le ferme pour de bon, une fois le nom de
        l’association enregistré ; il se relance depuis Paramètres, Version.
      </Typography.Paragraph>
    </Flex>
  );
}

interface Bilan {
  manques: string[];
  sauvegardes: boolean;
}

/** Ce qui manque encore, relu sur le serveur (chaque lecture indépendante : une erreur n'empêche pas les autres). */
async function lireBilan(): Promise<Bilan> {
  const lire = <T,>(chemin: string) =>
    appeler<T>('GET', chemin).catch(() => null);
  const [association, facturation, images, messagerie, sauvegardes] =
    await Promise.all([
      lire<{
        Nom: string;
        Adresse1: string;
        CP: string;
        Ville: string;
        Email: string;
        SIRET: string;
        NumeroRNA: string;
      }>('/parametres/association'),
      lire<{ MoyenPaiement: string; IBAN: string }>('/parametres/facturation'),
      lire<{ logo: boolean }>('/parametres/images'),
      lire<{ reglages: object | null }>('/parametres/messagerie'),
      lire<{ Cle: { Active: boolean } }>('/parametres/sauvegardes'),
    ]);
  const manques = [
    association &&
      !association.Nom.trim() &&
      'Le nom de l’association (étape Association)',
    association &&
      !(association.Adresse1 && association.CP && association.Ville) &&
      'L’adresse de l’association (étape Association)',
    association &&
      !association.Email &&
      'L’adresse e-mail de l’association, exigée sur les factures (étape Association)',
    association &&
      !association.SIRET &&
      'Le SIRET, exigé sur les factures (étape Association)',
    association &&
      !association.SIRET &&
      !association.NumeroRNA &&
      'Le numéro RNA ou le SIRET, exigé sur les reçus fiscaux (étape Association)',
    facturation &&
      ['30', '58'].includes(facturation.MoyenPaiement) &&
      !facturation.IBAN &&
      'L’IBAN, exigé pour les factures payables par virement (étape Facturation)',
    images && !images.logo && 'Le logo, facultatif (étape Logo)',
    messagerie &&
      !messagerie.reglages &&
      'La messagerie : sans elle, aucun envoi par e-mail ni code de mot de passe oublié (étape Messagerie)',
  ].filter((m): m is string => Boolean(m));

  return { manques, sauvegardes: Boolean(sauvegardes?.Cle.Active) };
}

function Fin() {
  const [bilan, setBilan] = useState<Bilan>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    lireBilan()
      .then(setBilan)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, []);

  if (erreur) return <Alert type="error" showIcon title={erreur} />;
  if (!bilan) return <Spin />;

  return (
    <Flex vertical gap={16} style={{ maxWidth: 720 }}>
      {bilan.manques.length === 0 ? (
        <Alert
          type="success"
          showIcon
          title="Les réglages principaux sont faits."
        />
      ) : (
        <Alert
          type="info"
          showIcon
          title="Reste à compléter (rien n’est bloquant pour l’instant)"
          description={
            <ul style={{ margin: 0, paddingInlineStart: 20 }}>
              {bilan.manques.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          }
        />
      )}
      {bilan.sauvegardes ? (
        <Alert
          type="success"
          showIcon
          title="La phrase secrète des sauvegardes est choisie : les sauvegardes automatiques sont actives."
        />
      ) : (
        <Alert
          type="warning"
          showIcon
          title="Aucune phrase secrète des sauvegardes"
          description="Sans elle, aucune sauvegarde n'est faite. Choisissez-la à l'étape Sauvegardes."
        />
      )}
      <Alert
        type="info"
        showIcon
        title="Clé de chiffrement"
        description="Rangez hors de l'appareil une copie du fichier simplyasso.env (guide d'installation, étape 5) : sa clé chiffre les RIB, le mot de passe de la messagerie et les sceaux. Perdue, ces données sont illisibles. Ne l'envoyez jamais par e-mail."
      />
      <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
        Simply Asso Web est en période d’essai : la licence se commande dans
        Paramètres, Licence.
      </Typography.Paragraph>
    </Flex>
  );
}
