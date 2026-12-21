import { Alert, App, Button, Flex, Form, Input } from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterEuros } from '../montants';
import type { ControleAvoir, FicheFacture } from '../types';
import { STATUT_ANNULEE } from './statuts';

/** Bouton d'annulation d'une facture émise, et sa confirmation. */
export function AnnulerFacture({
  facture,
  surAnnulation,
}: {
  facture: FicheFacture;
  /** Reçoit l'avoir émis. */
  surAnnulation: (avoir: FicheFacture) => void;
}) {
  const { message, modal } = App.useApp();
  const [controle, setControle] = useState<ControleAvoir>();
  const [envoi, setEnvoi] = useState(false);
  const chemin = `/factures/${facture.PK_UUID}/avoir`;

  const controler = async () => {
    setEnvoi(true);

    try {
      const lu = await appeler<ControleAvoir>('GET', `${chemin}/controle`);

      if (lu.Problemes.length === 0) {
        setControle(lu);
        return;
      }

      modal.warning({
        title: 'Avoir impossible pour le moment : à corriger',
        width: 560,
        content: (
          <ul style={{ paddingInlineStart: 20 }}>
            {lu.Problemes.map((texte) => (
              <li key={texte}>{texte}</li>
            ))}
          </ul>
        ),
      });
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <>
      <Button
        danger
        icon={ICONES.annuler}
        loading={envoi}
        onClick={() => void controler()}
      >
        Annuler par un avoir
      </Button>
      {controle && (
        <FenetreSaisie<{ Motif: string }>
          titre={`Annuler la facture ${facture.IDFacture} ?`}
          action={{
            texte: 'Émettre l’avoir',
            icone: ICONES.emettre,
            danger: true,
          }}
          valeurs={{}}
          surFermeture={() => setControle(undefined)}
          enregistrer={async ({ Motif }) => {
            const avoir = await appeler<FicheFacture>('POST', chemin, {
              Motif,
              ARembourser: controle.ARembourser,
              SansEmail: controle.SansEmail,
            });
            message.success(`Avoir ${avoir.IDFacture} émis`);
            surAnnulation(avoir);
          }}
        >
          <p>
            Un avoir de <strong>{formaterEuros(facture.TTC)} TTC</strong> sera
            émis aujourd'hui, avec son propre numéro. La facture restera visible
            avec l'état « Annulée ». C'est sans retour possible.
          </p>
          {controle.ARembourser > 0 ? (
            <Alert
              type="warning"
              showIcon
              title={`Le client a déjà versé ${formaterEuros(controle.ARembourser)} : ce montant sera à lui rembourser, puis à enregistrer sur l'avoir.`}
              style={{ marginBottom: 16 }}
            />
          ) : (
            <Alert
              type="info"
              showIcon
              title="La facture n'a pas été payée : l'avoir annule la dette du client. Rien à rembourser, rien en caisse."
              description="Si la prestation a eu lieu et que le client doit encore payer, n'annulez pas : l'avoir effacerait sa dette."
              style={{ marginBottom: 16 }}
            />
          )}
          {controle.SansEmail && (
            <Alert
              type="warning"
              showIcon
              title="Le client n'a pas d'adresse e-mail : elle est obligatoire pour une facture électronique, une plateforme de facturation peut refuser cet avoir."
              style={{ marginBottom: 16 }}
            />
          )}
          <Form.Item
            name="Motif"
            label="Motif"
            extra="Imprimé sur l'avoir."
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Le motif est obligatoire',
              },
            ]}
          >
            <Input
              maxLength={255}
              placeholder="Erreur de client, activité annulée…"
            />
          </Form.Item>
        </FenetreSaisie>
      )}
    </>
  );
}

/** Relie une facture annulée et son avoir ; permet de refaire la facture. */
export function LiensAvoir({
  facture,
  surOuverture,
  surRefaite,
}: {
  facture: FicheFacture;
  surOuverture: (id: string) => void;
  /** Reçoit le nouveau brouillon. */
  surRefaite: (brouillon: FicheFacture) => void;
}) {
  const { message } = App.useApp();
  const [envoi, setEnvoi] = useState(false);
  const annulee = facture.Statut === STATUT_ANNULEE;
  const lien = facture.Origine ?? facture.Avoir;

  if (!annulee && !lien) return null;

  const refaire = async () => {
    setEnvoi(true);

    try {
      const brouillon = await appeler<FicheFacture>(
        'POST',
        `/factures/${facture.PK_UUID}/refaire`,
      );
      message.success('Brouillon créé à partir de la facture annulée');
      surRefaite(brouillon);
    } catch (e) {
      message.error(messageErreur(e));
      setEnvoi(false);
    }
  };

  return (
    <Alert
      type="info"
      showIcon
      style={{ marginBottom: 16 }}
      title={
        facture.Origine
          ? `Cet avoir annule la facture ${facture.Origine.IDFacture}.${
              facture.Reste === 0 && facture.Reglements.length === 0
                ? ` Elle n'avait pas été payée. À rembourser : ${formaterEuros(0)}`
                : ''
            }`
          : lien
            ? `Facture annulée par l'avoir ${lien.IDFacture}.`
            : 'Facture annulée.'
      }
      description={
        <Flex gap={8} wrap>
          {lien && (
            <Button size="small" onClick={() => surOuverture(lien.PK_UUID)}>
              {facture.Origine ? 'Voir la facture' : "Voir l'avoir"}
            </Button>
          )}
          {annulee && facture.MembreUUID && facture.NomClient && (
            <Button size="small" loading={envoi} onClick={() => void refaire()}>
              Refaire la facture corrigée
            </Button>
          )}
        </Flex>
      }
    />
  );
}
