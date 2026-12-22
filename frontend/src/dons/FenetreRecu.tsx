import { Alert, App, Flex, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterEuros } from '../montants';
import type { Don } from '../types';
import { libelleNature, nomDonateur } from './libelles';

/** Réponse de `/dons/:id/recu/controle`. */
interface Controle {
  Problemes: string[];
  /** Le spécimen peut être dessiné. */
  Apercu: boolean;
}

/**
 * Avant de délivrer : le reçu tel qu'il sera (spécimen) et tout ce qui l'empêche encore.
 * Le bouton reste grisé tant qu'un problème existe (demandé le 22/12/2026).
 */
export function FenetreRecu({
  don,
  surFermeture,
  surDelivrance,
}: {
  don: Don;
  surFermeture: () => void;
  surDelivrance: () => void;
}) {
  const { message } = App.useApp();
  const [controle, setControle] = useState<Controle>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    appeler<Controle>('GET', `/dons/${don.PK_UUID}/recu/controle`)
      .then(setControle)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, [don.PK_UUID]);

  const pret = controle?.Problemes.length === 0;

  return (
    <FenetreSaisie<object>
      titre="Délivrer le reçu fiscal ?"
      largeur={860}
      action={{
        texte: 'Délivrer le reçu',
        icone: ICONES.emettre,
        bloque: !pret,
      }}
      valeurs={{}}
      surFermeture={surFermeture}
      enregistrer={async () => {
        const lu = await appeler<Don>('POST', `/dons/${don.PK_UUID}/recu`);
        message.success(`Reçu fiscal n° ${lu.Recu?.Numero} délivré`);
        surDelivrance();
      }}
    >
      <p>
        Don n° {don.ID_Don} de {nomDonateur(don)} :{' '}
        <strong>{formaterEuros(don.Montant)}</strong>,{' '}
        {libelleNature(don.Nature).toLowerCase()}, du {dateFr(don.DateDuDon)}.
      </p>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      {!controle && !erreur && (
        <Flex justify="center" style={{ padding: 32 }}>
          <Spin />
        </Flex>
      )}
      {controle && !pret && (
        <Alert
          type="error"
          showIcon
          title="Reçu impossible pour l'instant"
          description={
            <ul style={{ margin: 0, paddingInlineStart: 18 }}>
              {controle.Problemes.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          }
          style={{ marginBottom: 16 }}
        />
      )}
      {controle?.Apercu && (
        <iframe
          title="Spécimen du reçu fiscal"
          src={`/api/dons/${don.PK_UUID}/recu/apercu`}
          style={{
            width: '100%',
            height: '55vh',
            border: '1px solid #d9d9d9',
            borderRadius: 6,
            marginBottom: 16,
          }}
        />
      )}
      {pret && (
        <Alert
          type="warning"
          showIcon
          title="Vérifier le spécimen ci-dessus. Le reçu sera numéroté, daté d'aujourd'hui et scellé : il ne se modifiera plus."
          description="Une erreur se corrige en annulant le reçu (son numéro et son PDF restent), puis en délivrant un nouveau reçu. Délivrer un reçu à tort expose l'association à l'amende de l'article 1740 A du code général des impôts."
          style={{ marginBottom: 16 }}
        />
      )}
    </FenetreSaisie>
  );
}
