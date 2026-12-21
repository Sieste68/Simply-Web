import { Form, Input } from 'antd';
import { Formulaire } from './Formulaire';

interface Saisie {
  MailFacture: string;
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
            extra="Texte de l'e-mail auquel la facture est jointe."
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
