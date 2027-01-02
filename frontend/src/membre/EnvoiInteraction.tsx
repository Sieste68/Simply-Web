import {
  Alert,
  App,
  AutoComplete,
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Typography,
} from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ZoneJustificatif } from '../caisse/ZoneJustificatif';
import { ChampCopieAssociation, copieDeDepart } from '../CopieAssociation';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import type { DocumentJoint } from '../types';
import { FenetreSaisie } from './FenetreSaisie';

/** Pièces jointes : 10 Mo au total au plus (règle du serveur, comme l'e-mail aux membres). */
const TAILLE_MAX = 10 * 1024 * 1024;

interface EnvoiPasse {
  PK_UUID: string;
  Date: string | null;
  Heure: number | null;
  Destinataire: string;
  Objet: string;
  NbPJ: number;
}

interface Preparation {
  MessagerieReglee: boolean;
  Destinataire: string;
  Adresses: { Adresse: string; De: string }[];
  Objet: string;
  Texte: string;
  Documents: DocumentJoint[];
  CopieAssociation: boolean;
  EmailAssociation: string;
  Envois: EnvoiPasse[];
}

interface Saisie {
  Destinataire: string;
  Objet: string;
  Texte: string;
  Documents: string[];
  CopieAssociation: boolean;
}

/** « 02/01/2027 à 10:05 ». */
function moment({ Date: date, Heure }: EnvoiPasse): string {
  if (Heure === null) return dateFr(date);
  const deux = (n: number) => String(Math.floor(n)).padStart(2, '0');
  return `${dateFr(date)} à ${deux(Heure / 3600)}:${deux((Heure / 60) % 60)}`;
}

/** « 350 Ko », « 2,4 Mo ». */
function enMo(octets: number): string {
  return octets < 1024 * 1024
    ? `${Math.max(1, Math.round(octets / 1024))} Ko`
    : `${(octets / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
}

/**
 * E-mail à la personne depuis une interaction : adresse proposée (modifiable), objet repris du sujet, texte signé,
 * pièces jointes de l'interaction à cocher et nouveaux fichiers à glisser (enregistrés aussi dans l'interaction).
 * `surEnvoi` : après l'envoi (commentaire et pièces jointes de l'interaction ont changé).
 */
export function EnvoiInteraction({
  chemin,
  surEnvoi,
}: {
  /** `/membres/:id/interactions/:idInteraction`. */
  chemin: string;
  surEnvoi: () => void;
}) {
  const { message } = App.useApp();
  const [preparation, setPreparation] = useState<Preparation>();
  const [attente, setAttente] = useState(false);
  const [nouveaux, setNouveaux] = useState<File[]>([]);

  const ouvrir = async () => {
    setAttente(true);

    try {
      setNouveaux([]);
      setPreparation(await appeler<Preparation>('GET', `${chemin}/envoi`));
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setAttente(false);
    }
  };

  // Taille des pièces cochées inconnue ici : contrôlée par le serveur ; celle des nouveaux fichiers, tout de suite
  const tailleNouveaux = nouveaux.reduce((t, f) => t + f.size, 0);

  return (
    <>
      <Button
        icon={ICONES.envoyer}
        type="link"
        size="small"
        loading={attente}
        onClick={() => void ouvrir()}
      >
        Envoyer un e-mail
      </Button>
      {preparation && (
        <FenetreSaisie<Saisie>
          titre="Envoyer un e-mail"
          largeur={640}
          action={{ texte: 'Envoyer le message', icone: ICONES.envoyer }}
          valeurs={{
            Destinataire: preparation.Destinataire,
            Objet: preparation.Objet,
            Texte: preparation.Texte,
            Documents: [],
            CopieAssociation: copieDeDepart(preparation),
          }}
          surFermeture={() => setPreparation(undefined)}
          enregistrer={async (saisie) => {
            if (tailleNouveaux > TAILLE_MAX) {
              throw new Error(
                'Pièces jointes trop lourdes : 10 Mo au total au plus',
              );
            }

            const corps = new FormData();
            corps.append('Destinataire', saisie.Destinataire);
            corps.append('Objet', saisie.Objet);
            corps.append('Texte', saisie.Texte);
            corps.append('Documents', JSON.stringify(saisie.Documents ?? []));
            corps.append(
              'CopieAssociation',
              saisie.CopieAssociation ? 'oui' : 'non',
            );
            nouveaux.forEach((f) => corps.append('pieces', f, f.name));

            try {
              await appeler('POST', `${chemin}/envoi`, corps);
            } finally {
              // Les fichiers déposés ont pu être enregistrés même si l'envoi a échoué
              surEnvoi();
            }

            message.success(`Message envoyé à ${saisie.Destinataire}`);
          }}
        >
          {!preparation.MessagerieReglee && (
            <Alert
              type="warning"
              showIcon
              title="La messagerie n'est pas réglée : à faire dans Paramètres, Messagerie."
              style={{ marginBottom: 16 }}
            />
          )}
          {preparation.Envois.length > 0 && (
            <Alert
              type="info"
              showIcon
              title="Déjà envoyé depuis cette interaction"
              description={preparation.Envois.slice(0, 5).map((e) => (
                <div key={e.PK_UUID}>
                  Le {moment(e)}, à {e.Destinataire} : « {e.Objet} »
                </div>
              ))}
              style={{ marginBottom: 16 }}
            />
          )}
          <Form.Item
            name="Destinataire"
            label="Adresse e-mail"
            extra={
              !preparation.Destinataire &&
              'Aucune adresse e-mail dans la fiche : saisissez-la.'
            }
            rules={[
              { required: true, message: "L'adresse e-mail est obligatoire" },
              { type: 'email', message: "L'adresse e-mail n'est pas valide" },
            ]}
          >
            <AutoComplete
              maxLength={254}
              options={preparation.Adresses.map((a) => ({
                value: a.Adresse,
                label: `${a.Adresse} (${a.De})`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="Objet"
            label="Objet"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "L'objet est obligatoire",
              },
            ]}
          >
            <Input maxLength={200} />
          </Form.Item>
          <Form.Item
            name="Texte"
            label="Message"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Le message est obligatoire',
              },
            ]}
          >
            <Input.TextArea
              autoSize={{ minRows: 6, maxRows: 14 }}
              maxLength={10_000}
            />
          </Form.Item>
          {preparation.Documents.length > 0 && (
            <Form.Item
              name="Documents"
              label="Pièces jointes de l'interaction à joindre"
            >
              <Checkbox.Group
                style={{ flexDirection: 'column' }}
                options={preparation.Documents.map((d) => ({
                  value: d.PK_UUID,
                  label: d.Nom + d.Extension,
                }))}
              />
            </Form.Item>
          )}
          <Form.Item
            label="Autres fichiers"
            extra="Ils sont joints au message et enregistrés dans l'interaction."
          >
            <Flex vertical gap={4} align="start">
              {nouveaux.map((f) => (
                <Flex key={`${f.name}-${f.size}`} align="center" gap={8}>
                  <Typography.Text>
                    {f.name} ({enMo(f.size)})
                  </Typography.Text>
                  <Button
                    type="link"
                    size="small"
                    onClick={() =>
                      setNouveaux((liste) => liste.filter((n) => n !== f))
                    }
                  >
                    Enlever
                  </Button>
                </Flex>
              ))}
              <div style={{ alignSelf: 'stretch' }}>
                <ZoneJustificatif
                  multiple
                  tousTypes
                  limite="10 Mo au total au plus, pièces cochées comprises"
                  surFichiers={(fichiers) =>
                    setNouveaux((liste) => [
                      ...liste,
                      ...fichiers.filter(
                        (f) => !liste.some((n) => n.name === f.name),
                      ),
                    ])
                  }
                />
              </div>
              {tailleNouveaux > TAILLE_MAX && (
                <Typography.Text type="danger">
                  {enMo(tailleNouveaux)} : au-delà de 10 Mo, le message ne
                  partira pas.
                </Typography.Text>
              )}
            </Flex>
          </Form.Item>
          <ChampCopieAssociation email={preparation.EmailAssociation} />
          <ResumePieces nouveaux={nouveaux.length} />
        </FenetreSaisie>
      )}
    </>
  );
}

/** Nombre de pièces jointes (cochées et déposées), lu dans le formulaire de la fenêtre. */
function ResumePieces({ nouveaux }: { nouveaux: number }) {
  const coches = (Form.useWatch('Documents') as string[] | undefined) ?? [];
  const nombre = coches.length + nouveaux;
  return (
    <Typography.Text type="secondary">
      {nombre === 0
        ? 'Aucune pièce jointe.'
        : `${nombre} pièce${nombre > 1 ? 's' : ''} jointe${nombre > 1 ? 's' : ''}.`}{' '}
      L'envoi sera noté dans le commentaire de l'interaction.
    </Typography.Text>
  );
}
