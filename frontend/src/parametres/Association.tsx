import { App, Button, Col, Form, Input, Row, Space, Switch } from 'antd';
import { ICONES } from '../icones';
import { ChampsAdresse } from '../membre/ChampsAdresse';
import { Formulaire } from './Formulaire';

interface Saisie {
  Nom: string;
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  Email: string;
  SIRET: string;
  APE: string;
  NumTVA: string;
  NumeroRNA: string;
  DroitLocal: boolean;
}

export function Association() {
  return (
    <Formulaire<Saisie>
      chemin="/parametres/association"
      lire={(reponse) => {
        // Le SIREN est déduit du SIRET par le serveur, qui le refuse en écriture
        const { SIREN: _, ...fiche } = reponse as Saisie & { SIREN: string };
        return fiche;
      }}
    >
      {({ enregistre, signaler }) => (
        <>
          <Form.Item
            name="Nom"
            label="Nom de l'association"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "Le nom de l'association est obligatoire",
              },
            ]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <ChampsAdresse adresse={enregistre} association />
          <Form.Item name="Email" label="Adresse e-mail">
            <Input maxLength={255} />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={14}>
              <Form.Item name="SIRET" label="SIRET">
                <Input maxLength={20} placeholder="14 chiffres" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={10}>
              <Form.Item name="APE" label="Code APE">
                <Input maxLength={10} placeholder="9499Z" />
              </Form.Item>
            </Col>
          </Row>
          <NumeroTva surCalcul={signaler} />
          <Form.Item
            name="NumeroRNA"
            label="Numéro RNA"
            extra="W suivi de 9 caractères (répertoire national des associations). En Alsace-Moselle : numéro au registre des associations du tribunal. Imprimé sur les reçus fiscaux (à défaut du SIREN), la liste des dirigeants et la licence."
          >
            <Input
              maxLength={30}
              style={{ width: 260 }}
              placeholder="W123456789"
            />
          </Form.Item>
          <Form.Item
            name="DroitLocal"
            label="Association inscrite de droit local (Alsace-Moselle)"
            valuePropName="checked"
            extra="Bas-Rhin, Haut-Rhin et Moselle : la liste des dirigeants demande alors la date et le lieu de naissance (et non la profession)."
          >
            <Switch />
          </Form.Item>
        </>
      )}
    </Formulaire>
  );
}

function NumeroTva({ surCalcul }: { surCalcul: () => void }) {
  const { message } = App.useApp();
  const form = Form.useFormInstance<Saisie>();

  /** Clé officielle du n° de TVA français : (12 + 3 × (SIREN modulo 97)) modulo 97. */
  const calculer = () => {
    const siret = String(form.getFieldValue('SIRET') ?? '').replace(/\s/g, '');

    if (!/^\d{14}$/.test(siret)) {
      message.warning("Saisissez d'abord le SIRET (14 chiffres)");
      return;
    }

    const siren = siret.slice(0, 9);
    const cle = String((12 + 3 * (Number(siren) % 97)) % 97).padStart(2, '0');
    form.setFieldsValue({ NumTVA: `FR${cle}${siren}` });
    surCalcul();
  };

  return (
    <Form.Item
      label="N° de TVA intracommunautaire"
      htmlFor="NumTVA"
      extra="Laissez vide si l'association n'en a pas."
    >
      <Space.Compact style={{ width: '100%' }}>
        <Form.Item name="NumTVA" noStyle>
          <Input id="NumTVA" maxLength={20} />
        </Form.Item>
        <Button icon={ICONES.calculer} onClick={calculer}>
          Calculer
        </Button>
      </Space.Compact>
    </Form.Item>
  );
}
