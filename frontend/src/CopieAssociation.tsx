import { Checkbox, Form } from 'antd';

/**
 * Copie cachée à l'association (demandée le 29/12/2026) : case des écrans d'envoi d'e-mails, cochée selon le
 * réglage de Paramètres, Messagerie. Grisée si l'association n'a pas d'adresse e-mail (Paramètres, Association).
 */
function libelle(email: string): string {
  return email
    ? `Copie cachée à l'association (${email})`
    : "Copie cachée à l'association : impossible, son adresse e-mail n'est pas renseignée (Paramètres, Association)";
}

/** Valeur de départ de la case : le réglage par défaut, si une adresse existe. */
export function copieDeDepart(p: {
  CopieAssociation: boolean;
  EmailAssociation: string;
}): boolean {
  return p.CopieAssociation && p.EmailAssociation !== '';
}

/** Dans un formulaire Ant Design : champ booléen `CopieAssociation`. */
export function ChampCopieAssociation({ email }: { email: string }) {
  return (
    <Form.Item
      name="CopieAssociation"
      valuePropName="checked"
      style={{ marginBottom: 12 }}
    >
      <Checkbox disabled={!email || undefined}>{libelle(email)}</Checkbox>
    </Form.Item>
  );
}

/** Hors formulaire : case contrôlée. */
export function CaseCopieAssociation({
  email,
  checked,
  onChange,
}: {
  email: string;
  checked: boolean;
  onChange: (coche: boolean) => void;
}) {
  return (
    <Checkbox
      checked={checked}
      disabled={!email || undefined}
      onChange={(e) => onChange(e.target.checked)}
    >
      {libelle(email)}
    </Checkbox>
  );
}
