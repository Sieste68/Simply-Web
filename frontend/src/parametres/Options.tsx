import { Form, InputNumber, Select, Switch } from 'antd';
import type { Options as ValeursOptions } from '../options';
import { MOIS } from '../saisons';
import { Formulaire } from './Formulaire';

type Saisie = ValeursOptions;

export function Options() {
  return (
    <Formulaire<Saisie> chemin="/parametres/options">
      {() => (
        <>
          <Form.Item
            name="DebutSaison"
            label="Début de la saison de gestion"
            extra="Repris par les graphiques et par les périodes proposées en caisse, années passées comprises. Janvier : année civile. Le numéro des factures repart toujours à 1 en janvier."
          >
            <Select
              style={{ width: 200 }}
              options={MOIS.map(({ value, label }) => ({
                value,
                label: `1er ${label}`,
              }))}
            />
          </Form.Item>
          <Interrupteur
            name="DevisActif"
            label="Gestion des devis"
            extra="Désactivée : la rubrique et l'onglet Devis sont masqués, rien n'est effacé."
          />
          <Form.Item
            name="DevisValiditeMois"
            label="Durée de validité d'un devis"
            extra="Proposée pour chaque nouveau devis ; la date reste modifiable sur le devis."
            rules={[{ required: true, message: 'Indiquez un nombre de mois' }]}
          >
            <InputNumber
              min={1}
              max={24}
              precision={0}
              suffix="mois"
              style={{ width: 160 }}
            />
          </Form.Item>
          <Interrupteur name="BureauActif" label="Gestion du bureau" />
          <Interrupteur
            name="DocumentsMembres"
            label="Documents dans la fiche des membres"
            extra="L'onglet Documents est toujours présent sur la fiche d'un prospect. Activé : aussi sur celle d'un membre. Une fiche qui a déjà des documents garde son onglet."
          />
          <Interrupteur name="DonActif" label="Gestion des dons" />
          <Interrupteur
            name="DonSansCaisse"
            label="Don sans mouvement de caisse"
            extra="Activée : un don en argent n'entre pas en caisse. À n'utiliser que si les dons y sont saisis autrement (par exemple un seul mouvement mensuel)."
            selon="DonActif"
          />
          <Interrupteur
            name="PostItActifs"
            label="Post-it"
            extra="Notes partagées par toute l'équipe, dans le panneau « Les dernières infos » (bouton en haut à droite). Désactivés : le bouton est masqué, rien n'est effacé."
          />
          <Interrupteur
            name="PostItAuDemarrage"
            label="Ouvrir les post-it à la connexion"
            extra="Le panneau s'ouvre à la connexion s'il y a des notes en cours."
            selon="PostItActifs"
          />
          <Form.Item
            name="PostItDelaiJours"
            label="Durée d'affichage d'un post-it"
            extra="Passé ce délai, la note quitte le panneau ; elle reste visible dans « Tout voir »."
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
      <Switch disabled={(selon !== undefined && !active) || undefined} />
    </Form.Item>
  );
}
