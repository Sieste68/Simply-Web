import { Alert, App, Form, Input } from 'antd';
import { appeler } from '../api';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterEuros } from '../montants';
import type { Mouvement } from '../types';

/** Confirmation avant de figer les mouvements choisis. */
export function FenetreVerification({
  mouvements,
  surFermeture,
  surVerification,
}: {
  mouvements: Mouvement[];
  surFermeture: () => void;
  surVerification: () => void;
}) {
  const { message } = App.useApp();
  const nb = mouvements.length;
  const total =
    mouvements.reduce(
      (s, m) => s + (m.Recette ? 1 : -1) * Math.round(m.MontantTTC * 100),
      0,
    ) / 100;

  return (
    <FenetreSaisie<object>
      titre={nb > 1 ? `Vérifier ${nb} mouvements ?` : 'Vérifier ce mouvement ?'}
      action={{ texte: 'Vérifier', icone: ICONES.present }}
      valeurs={{}}
      surFermeture={surFermeture}
      enregistrer={async () => {
        await appeler('POST', '/caisse/verification', {
          Mouvements: mouvements.map((m) => m.PK_UUID),
          Total: total,
        });
        message.success(nb > 1 ? 'Mouvements vérifiés' : 'Mouvement vérifié');
        surVerification();
      }}
    >
      <p>
        {nb === 1 && `${mouvements[0].Description}. `}
        Résultat TTC : <strong>{formaterEuros(total)}</strong>
      </p>
      <Alert
        type="warning"
        showIcon
        title="Cette vérification est sans retour possible."
        description="Les mouvements, et les règlements de facture liés, ne pourront plus être modifiés ni retirés. Une erreur se corrigera par un mouvement inverse."
        style={{ marginBottom: 16 }}
      />
    </FenetreSaisie>
  );
}

/** Annule un mouvement vérifié par un mouvement inverse. */
export function FenetreInverse({
  mouvement: m,
  surFermeture,
  surAnnulation,
}: {
  mouvement: Mouvement;
  surFermeture: () => void;
  surAnnulation: () => void;
}) {
  const { message } = App.useApp();

  return (
    <FenetreSaisie<{ Motif: string }>
      titre="Annuler par un mouvement inverse ?"
      action={{ texte: 'Créer le mouvement inverse', icone: ICONES.inverser }}
      valeurs={{}}
      surFermeture={surFermeture}
      enregistrer={async (saisie) => {
        await appeler('POST', `/caisse/${m.PK_UUID}/annulation`, saisie);
        message.success('Mouvement inverse créé');
        surAnnulation();
      }}
    >
      <p>
        {m.Description} : <strong>{formaterEuros(m.MontantTTC)}</strong>. Ce
        mouvement reste dans la liste ; un mouvement inverse, daté
        d'aujourd'hui, le compense.
      </p>
      <Alert
        type="warning"
        showIcon
        title="Le mouvement inverse est vérifié aussitôt, sans retour possible."
        description={
          m.Don
            ? `Le don n° ${m.Don.ID_Don} est annulé : il ne compte plus.`
            : m.Facture &&
              (m.MontantTTC < 0
                ? "Le remboursement est annulé : la somme est de nouveau à rembourser sur l'avoir."
                : `Le paiement est annulé : la somme est de nouveau à payer sur la facture${m.Facture.IDFacture && ` ${m.Facture.IDFacture}`}. Un reçu déjà créé est annulé.`)
        }
        style={{ marginBottom: 16 }}
      />
      <Form.Item
        name="Motif"
        label="Motif"
        extra="Écrit dans la description du mouvement inverse."
        rules={[
          {
            required: true,
            whitespace: true,
            message: 'Le motif est obligatoire',
          },
        ]}
      >
        <Input
          autoFocus
          maxLength={100}
          placeholder="Chèque refusé, erreur de montant…"
        />
      </Form.Item>
    </FenetreSaisie>
  );
}
