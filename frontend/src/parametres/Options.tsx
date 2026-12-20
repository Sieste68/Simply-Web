import { Alert, Form, InputNumber, Switch } from 'antd';
import { Formulaire } from './Formulaire';

interface Saisie {
  DonActif: boolean;
  BureauActif: boolean;
  DevisActif: boolean;
  DonSansCaisse: boolean;
  PostItActifs: boolean;
  PostItAuDemarrage: boolean;
  PostItDelaiJours: number;
}

export function Options() {
  return (
    <Formulaire<Saisie> chemin="/parametres/options">
      {() => (
        <>
          <Alert
            type="info"
            showIcon
            title="Ces choix s'appliqueront quand les modules devis, dons, bureau et Post-it seront ajoutés."
            style={{ marginBottom: 16 }}
          />
          <Interrupteur name="DevisActif" label="Gestion des devis" />
          <Interrupteur name="BureauActif" label="Gestion du bureau" />
          <Interrupteur name="DonActif" label="Gestion des dons" />
          <Interrupteur
            name="DonSansCaisse"
            label="Don sans mouvement de caisse"
            extra="À activer uniquement en cas de don mensuel, quand un seul formulaire de dons annuel est émis."
            selon="DonActif"
          />
          <Interrupteur name="PostItActifs" label="Post-it" />
          <Interrupteur
            name="PostItAuDemarrage"
            label="Afficher les Post-it au démarrage"
            selon="PostItActifs"
          />
          <Form.Item
            name="PostItDelaiJours"
            label="Délai avant suppression des Post-it"
            rules={[{ required: true, message: 'Indiquez un nombre de jours' }]}
          >
            <InputNumber
              min={1}
              max={3650}
              precision={0}
              suffix="jours"
              style={{ width: 160 }}
            />
          </Form.Item>
        </>
      )}
    </Formulaire>
  );
}

/** `selon` : option dont celle-ci dépend ; désactivée, elle grise l'interrupteur. */
function Interrupteur({
  name,
  label,
  extra,
  selon,
}: {
  name: keyof Saisie;
  label: string;
  extra?: string;
  selon?: keyof Saisie;
}) {
  const form = Form.useFormInstance<Saisie>();
  const active = Form.useWatch(selon ?? name, form);

  return (
    <Form.Item
      name={name}
      label={label}
      extra={extra}
      valuePropName="checked"
      layout="horizontal"
      colon={false}
      style={{ marginBottom: 16 }}
    >
      <Switch disabled={selon !== undefined && !active} />
    </Form.Item>
  );
}
