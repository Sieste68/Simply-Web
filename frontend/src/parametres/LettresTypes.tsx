import { Form, Input } from 'antd';
import { Formulaire } from './Formulaire';

interface Saisie {
  MailFacture: string;
  MailDevis: string;
  MailRecu: string;
  ConditionsSpecifiques: string;
}

export function LettresTypes() {
  return (
    <Formulaire<Saisie> chemin="/parametres/lettres-types">
      {() => (
        <>
          <Form.Item
            name="MailFacture"
            label="Message d'envoi d'une facture"
            extra="Texte de l'e-mail auquel la facture est jointe, modifiable avant chaque envoi. Vide : un court message est proposé."
          >
            <Input.TextArea
              autoSize={{ minRows: 6, maxRows: 18 }}
              maxLength={10_000}
            />
          </Form.Item>
          <Form.Item
            name="MailDevis"
            label="Message d'envoi d'un devis"
            extra="Texte de l'e-mail auquel le devis est joint, modifiable avant chaque envoi. Vide : un court message est proposé."
          >
            <Input.TextArea
              autoSize={{ minRows: 6, maxRows: 18 }}
              maxLength={10_000}
            />
          </Form.Item>
          <Form.Item
            name="MailRecu"
            label="Message d'envoi d'un reçu fiscal"
            extra="Texte de l'e-mail auquel le reçu fiscal est joint, modifiable avant chaque envoi. Vide : un court message de remerciement est proposé."
          >
            <Input.TextArea
              autoSize={{ minRows: 6, maxRows: 18 }}
              maxLength={10_000}
            />
          </Form.Item>
          <Form.Item
            name="ConditionsSpecifiques"
            label="Conditions spécifiques des devis"
            extra="Ajoutées au pied de chaque devis. Laissez vide s'il n'y en a pas."
          >
            <Input.TextArea
              autoSize={{ minRows: 4, maxRows: 18 }}
              maxLength={10_000}
            />
          </Form.Item>
        </>
      )}
    </Formulaire>
  );
}
