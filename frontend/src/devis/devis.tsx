import { App, Tag } from 'antd';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { FenetreFacture } from '../factures/FenetreFacture';
import { Liste, type Modal } from '../factures/emission';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import type {
  ControleFacture,
  DevisListe,
  FicheDevis,
  FicheFacture,
} from '../types';

/** À partir de ce statut, le devis est émis et ne se modifie plus. */
export const STATUT_EMIS = 2;
export const STATUT_ACCEPTE = 3;

const STATUTS = [
  { label: 'Brouillon', color: 'blue' },
  { label: 'Brouillon', color: 'blue' },
  { label: 'En attente', color: 'gold' },
  { label: 'Accepté', color: 'green' },
  { label: 'Refusé', color: 'red' },
];

export function lireStatut(devis: DevisListe): {
  label: string;
  color?: string;
} {
  return devis.Expire
    ? { label: 'Expiré', color: 'orange' }
    : (STATUTS[devis.Statut] ?? { label: 'Inconnu' });
}

export function StatutDevis({ devis }: { devis: DevisListe }) {
  const { label, color } = lireStatut(devis);
  return <Tag color={color}>{label}</Tag>;
}

/** Adresse du PDF : épreuve d'un brouillon, ou PDF enregistré d'un devis émis. */
export const cheminPdf = (id: string) => `/api/devis/${id}/pdf`;

/**
 * Contrôle un brouillon enregistré, demande confirmation puis l'émet.
 * Renvoie le devis émis, ou undefined s'il ne l'a pas été.
 */
export async function confirmerEmission(
  modal: Modal,
  devis: FicheDevis,
): Promise<FicheDevis | undefined> {
  const { Problemes, Avertissements } = await appeler<
    Omit<ControleFacture, 'SansEmail'>
  >('GET', `/devis/${devis.PK_UUID}/controle`);

  if (Problemes.length > 0) {
    await modal.warning({
      title: 'Devis non émis : à corriger',
      width: 560,
      content: <Liste textes={Problemes} />,
    });
    return undefined;
  }

  const accord = await modal.confirm({
    title: 'Émettre le devis définitif ?',
    width: 560,
    content: (
      <>
        <p>
          Devis pour <strong>{devis.NomClient}</strong>, total{' '}
          <strong>{formaterEuros(devis.TTC)} TTC</strong>, valable jusqu'au{' '}
          {dateFr(devis.ValidTo)}.
        </p>
        {Avertissements.length > 0 && <Liste textes={Avertissements} />}
        <p>
          Il recevra son numéro et sera daté d'aujourd'hui. Il ne pourra plus
          être modifié ni supprimé, mais vous pourrez le dupliquer.
        </p>
      </>
    ),
    okText: 'Émettre',
    cancelText: 'Annuler',
  });

  return accord
    ? appeler<FicheDevis>('POST', `/devis/${devis.PK_UUID}/emission`, {
        TTC: devis.TTC,
      })
    : undefined;
}

/**
 * Réponse du client, depuis la liste ou le devis ouvert.
 * `fenetre` est à placer dans l'écran : elle montre la facture créée.
 */
export function useReponse(surChangement: () => void): {
  accepter: (devis: DevisListe) => void;
  refuser: (devis: DevisListe) => void;
  ouvrirFacture: (id: string) => void;
  fenetre: ReactNode;
} {
  const { message, modal } = App.useApp();
  const [facture, setFacture] = useState<string>();

  const executer = async (fonction: () => Promise<void>) => {
    try {
      await fonction();
    } catch (e) {
      message.error(messageErreur(e));
    }

    surChangement();
  };

  const accepter = (devis: DevisListe) => {
    const dejaAccepte = devis.Statut === STATUT_ACCEPTE;
    modal.confirm({
      title: dejaAccepte
        ? `Créer de nouveau la facture du devis ${devis.IDDevis} ?`
        : `Le client a accepté le devis ${devis.IDDevis} ?`,
      content: (
        <>
          <p>
            {devis.NomClient}, {formaterEuros(devis.TTC)} TTC.
          </p>
          {devis.Expire && (
            <p>
              La validité de ce devis s'est terminée le {dateFr(devis.ValidTo)}{' '}
              : l'association n'est plus tenue par ce prix.
            </p>
          )}
          <p>
            Un brouillon de facture de même contenu sera créé. Vous pourrez le
            vérifier et le modifier avant de l'émettre.
          </p>
        </>
      ),
      okText: dejaAccepte ? 'Créer la facture' : 'Devis accepté',
      okButtonProps: { icon: ICONES.present },
      cancelText: 'Annuler',
      onOk: () =>
        executer(async () => {
          const cree = await appeler<{
            Devis: FicheDevis;
            Facture: FicheFacture;
          }>('POST', `/devis/${devis.PK_UUID}/acceptation`);

          if (cree.Facture.TTC === cree.Devis.TTC) {
            message.success('Brouillon de facture créé');
          } else {
            message.warning(
              `Régime de TVA changé depuis le devis : la facture fait ${formaterEuros(cree.Facture.TTC)} TTC au lieu de ${formaterEuros(cree.Devis.TTC)}. À vérifier.`,
              10,
            );
          }

          setFacture(cree.Facture.PK_UUID);
        }),
    });
  };

  const refuser = (devis: DevisListe) => {
    modal.confirm({
      title: `Le client a refusé le devis ${devis.IDDevis} ?`,
      content: `${devis.NomClient || 'Client supprimé'}, ${formaterEuros(devis.TTC)} TTC. C'est sans retour possible ; le devis restera visible et pourra être dupliqué.`,
      okText: 'Devis refusé',
      okButtonProps: { danger: true, icon: ICONES.absent },
      cancelText: 'Annuler',
      onOk: () =>
        executer(async () => {
          await appeler('POST', `/devis/${devis.PK_UUID}/refus`);
          message.success('Devis refusé');
        }),
    });
  };

  return {
    accepter,
    refuser,
    ouvrirFacture: setFacture,
    fenetre: facture && (
      <FenetreFacture
        id={facture}
        surFermeture={() => {
          setFacture(undefined);
          surChangement();
        }}
        surEnregistrement={surChangement}
      />
    ),
  };
}
