import type { App } from 'antd';
import { appeler } from '../api';
import { formaterEuros } from '../montants';
import type { ControleFacture, FicheFacture } from '../types';
import { TYPES } from './statuts';

/** Adresse du PDF : épreuve d'un brouillon, ou PDF Factur-X enregistré d'une facture émise. */
export const cheminPdf = (id: string) => `/api/factures/${id}/pdf`;

export type Modal = ReturnType<typeof App.useApp>['modal'];

/**
 * Contrôle un brouillon enregistré, demande confirmation puis l'émet.
 * Renvoie la facture émise, ou undefined si elle ne l'a pas été.
 */
export async function confirmerEmission(
  modal: Modal,
  facture: FicheFacture,
): Promise<FicheFacture | undefined> {
  const { Problemes, SansEmail, Avertissements } =
    await appeler<ControleFacture>(
      'GET',
      `/factures/${facture.PK_UUID}/controle`,
    );

  if (Problemes.length > 0) {
    await modal.warning({
      title: 'Facture non émise : à corriger',
      width: 560,
      content: <Liste textes={Problemes} />,
    });
    return undefined;
  }

  const aSavoir = [
    ...(SansEmail
      ? [
          "Le client n'a pas d'adresse e-mail : elle est obligatoire pour une facture électronique, une plateforme de facturation peut refuser celle-ci.",
        ]
      : []),
    ...Avertissements,
  ];
  const accord = await modal.confirm({
    title: 'Émettre la facture définitive ?',
    width: 560,
    content: (
      <>
        <p>
          {TYPES[facture.Type]} pour <strong>{facture.NomClient}</strong>, total{' '}
          <strong>{formaterEuros(facture.TTC)} TTC</strong>.
        </p>
        {aSavoir.length > 0 && <Liste textes={aSavoir} />}
        <p>
          Elle recevra son numéro et sera datée d'aujourd'hui. Elle ne pourra
          plus être modifiée ni supprimée.
        </p>
      </>
    ),
    okText: SansEmail ? 'Émettre sans e-mail' : 'Émettre',
    cancelText: 'Annuler',
  });

  return accord
    ? appeler<FicheFacture>('POST', `/factures/${facture.PK_UUID}/emission`, {
        TTC: facture.TTC,
        SansEmail,
      })
    : undefined;
}

export function Liste({ textes }: { textes: string[] }) {
  return (
    <ul style={{ paddingInlineStart: 20 }}>
      {textes.map((texte) => (
        <li key={texte}>{texte}</li>
      ))}
    </ul>
  );
}
