import { Alert, App, Button, Form, Input } from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampCopieAssociation, copieDeDepart } from '../CopieAssociation';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import type { Envoi, PreparationEnvoi } from '../types';

interface Saisie {
  Destinataire: string;
  Objet: string;
  Texte: string;
  CopieAssociation: boolean;
}

/** « 21/12/2026 à 16:05 ». */
function moment({ Date: date, Heure }: Envoi): string {
  if (Heure === null) return dateFr(date);
  const deux = (n: number) => String(Math.floor(n)).padStart(2, '0');
  return `${dateFr(date)} à ${deux(Heure / 3600)}:${deux((Heure / 60) % 60)}`;
}

/**
 * Envoi par e-mail d'une facture, d'un avoir, d'un devis émis ou d'un reçu fiscal : message à relire, puis envoyé.
 * `dons` : `id` est le don, le reçu envoyé est son reçu en vigueur.
 */
export function BoutonEnvoi({
  genre,
  id,
  titre,
  dansListe = false,
}: {
  genre: 'factures' | 'devis' | 'dons';
  id: string;
  /** « Facture 2026-00001 ». */
  titre: string;
  dansListe?: boolean;
}) {
  const { message } = App.useApp();
  const [preparation, setPreparation] = useState<PreparationEnvoi>();
  const [attente, setAttente] = useState(false);
  const chemin =
    genre === 'dons' ? `/dons/${id}/recu/envoi` : `/${genre}/${id}/envoi`;

  const ouvrir = async () => {
    setAttente(true);

    try {
      setPreparation(await appeler<PreparationEnvoi>('GET', chemin));
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setAttente(false);
    }
  };

  return (
    <>
      <Button
        type={dansListe ? 'link' : 'default'}
        size={dansListe ? 'small' : undefined}
        icon={ICONES.envoyer}
        loading={attente}
        onClick={() => void ouvrir()}
      >
        Envoyer
      </Button>
      {preparation && (
        <FenetreSaisie<Saisie>
          titre={`${titre} : envoyer par e-mail`}
          action={{ texte: 'Envoyer le message', icone: ICONES.envoyer }}
          valeurs={{
            Destinataire: preparation.Destinataire,
            Objet: preparation.Objet,
            Texte: preparation.Texte,
            CopieAssociation: copieDeDepart(preparation),
          }}
          surFermeture={() => setPreparation(undefined)}
          enregistrer={async (saisie) => {
            await appeler<Envoi[]>('POST', chemin, saisie);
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
              title="Déjà envoyé"
              description={preparation.Envois.slice(0, 5).map((e) => (
                <div key={e.PK_UUID}>
                  Le {moment(e)}, à {e.Destinataire}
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
              (genre === 'dons'
                ? "Le donateur n'a pas d'adresse e-mail dans le don."
                : "Le client n'a pas d'adresse e-mail dans sa fiche.")
            }
            rules={[
              { required: true, message: "L'adresse e-mail est obligatoire" },
              { type: 'email', message: "L'adresse e-mail n'est pas valide" },
            ]}
          >
            <Input maxLength={254} />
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
            extra={`Pièce jointe : ${preparation.PieceJointe}`}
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
          <ChampCopieAssociation email={preparation.EmailAssociation} />
        </FenetreSaisie>
      )}
    </>
  );
}
