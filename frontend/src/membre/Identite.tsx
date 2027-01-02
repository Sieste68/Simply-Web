import {
  Alert,
  App,
  AutoComplete,
  Button,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  Radio,
  Row,
  Select,
  Space,
  Switch,
} from 'antd';
import { useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import { ChampDate } from '../dates';
import type { FicheMembre, MembreListe } from '../types';

type Saisie = Pick<
  FicheMembre,
  | 'EstUnProspect'
  | 'Civilite'
  | 'Nom'
  | 'Prenom'
  | 'Entreprise'
  | 'TypeProspect'
  | 'SIREN'
  | 'SIRET'
  | 'NumTVA'
  | 'DatedeNaissance'
  | 'DateInscription'
  | 'DateSortie'
  | 'Actif'
  | 'Licence'
  | 'DroitImage'
  | 'Assurance'
  | 'CM'
  | 'Notes'
> & { Regroupement: string | null; Famille: string | null };

/** Mêmes valeurs que 4D pour une nouvelle fiche : Monsieur, membre (ou prospect, d'après la liste), actif. */
function valeurs(membre?: FicheMembre, prospect = false): Saisie {
  // Un membre rattaché à lui-même n'est rattaché à personne : zone vide
  const autre = (lien?: { PK_UUID: string } | null) =>
    lien && lien.PK_UUID !== membre?.PK_UUID ? lien.PK_UUID : null;

  return {
    EstUnProspect: membre?.EstUnProspect ?? prospect,
    Civilite: membre?.Civilite ?? true,
    Nom: membre?.Nom ?? '',
    Prenom: membre?.Prenom ?? '',
    Entreprise: membre?.Entreprise ?? '',
    TypeProspect: membre?.TypeProspect ?? null,
    SIREN: membre?.SIREN ?? '',
    SIRET: membre?.SIRET ?? '',
    NumTVA: membre?.NumTVA ?? '',
    DatedeNaissance: membre?.DatedeNaissance ?? null,
    DateInscription: membre?.DateInscription ?? null,
    DateSortie: membre?.DateSortie ?? null,
    Actif: membre?.Actif ?? true,
    Licence: membre?.Licence ?? '',
    DroitImage: membre?.DroitImage ?? false,
    Assurance: membre?.Assurance ?? false,
    CM: membre?.CM ?? false,
    Notes: membre?.Notes ?? null,
    Regroupement: autre(membre?.FactureA),
    Famille: autre(membre?.AssocieA),
  };
}

const sansAccent = (texte: string) =>
  texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function Identite({
  membre,
  prospect,
  surType,
  surModification,
  surEnregistrement,
}: {
  membre?: FicheMembre;
  /** Nouvelle fiche : type prospect proposé d'office (liste des prospects affichée). */
  prospect?: boolean;
  /** Type de fiche choisi (titre de la fenêtre d'une nouvelle fiche). */
  surType?: (prospect: boolean) => void;
  surModification: (modifie: boolean) => void;
  surEnregistrement: (membre: FicheMembre) => void;
}) {
  const [form] = Form.useForm<Saisie>();
  const estUnProspect =
    Form.useWatch('EstUnProspect', form) ?? prospect ?? false;
  useEffect(() => surType?.(estUnProspect), [estUnProspect, surType]);
  const [autres, setAutres] = useState<
    { value: string; label: string; prospect: boolean }[]
  >([]);
  const [types, setTypes] = useState<{ value: string }[]>([]);
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const id = membre?.PK_UUID;
  const payeur = Form.useWatch('Regroupement', form) as
    string | null | undefined;

  useEffect(() => {
    void Promise.all([
      appeler<MembreListe[]>('GET', '/membres'),
      appeler<string[]>('GET', '/membres/types-prospect'),
    ])
      .then(([membres, natures]) => {
        setAutres(
          membres
            .filter((m) => m.PK_UUID !== id)
            .map((m) => ({
              value: m.PK_UUID,
              label: m.NomComplet,
              prospect: m.EstUnProspect,
            }))
            // Ordre alphabétique du nom affiché (la liste vient triée par nom, pas par dénomination)
            .sort((a, b) =>
              a.label.localeCompare(b.label, 'fr', { sensitivity: 'base' }),
            ),
        );
        setTypes(natures.map((value) => ({ value })));
      })
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, [id]);

  const enregistrer = async (saisie: Saisie) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      // Rattachement effacé par la croix : la liste vaut undefined, absent de la requête
      // (= inchangé pour le serveur) ; null le remet sur la fiche elle-même.
      // Un prospect n'est « Associé à » personne : lien remis sur la fiche elle-même
      const liens = {
        Regroupement: saisie.Regroupement ?? null,
        Famille: saisie.EstUnProspect ? null : (saisie.Famille ?? null),
      };
      // SIRET et n° de TVA ne valent que pour un prospect : effacés s'il ne l'est plus
      const envoye = saisie.EstUnProspect
        ? { ...saisie, ...liens }
        : { ...saisie, ...liens, SIRET: '', NumTVA: '' };
      const enregistre = await (membre
        ? appeler<FicheMembre>('PATCH', `/membres/${id}`, envoye)
        : appeler<FicheMembre>('POST', '/membres', envoye));
      // Le serveur met en forme les noms et peut rattacher à la tête du groupe
      form.setFieldsValue(valeurs(enregistre));
      surModification(false);
      surEnregistrement(enregistre);
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEnvoi(false);
  };

  const choixMembre = (options = autres) => (
    <Select
      allowClear
      placeholder="Personne"
      options={options}
      showSearch={{
        filterOption: (texte, option) =>
          sansAccent(option?.label ?? '').includes(sansAccent(texte)),
      }}
    />
  );

  return (
    <Form<Saisie>
      form={form}
      layout="vertical"
      requiredMark={false}
      initialValues={valeurs(membre, prospect)}
      onValuesChange={() => surModification(true)}
      onFinish={enregistrer}
    >
      <Row gutter={16}>
        <Col xs={24} sm={estUnProspect ? 12 : 9}>
          <Form.Item name="EstUnProspect" label="Type de fiche">
            <Radio.Group
              options={[
                { value: false, label: 'Membre' },
                { value: true, label: 'Prospect' },
              ]}
            />
          </Form.Item>
        </Col>
        {!estUnProspect && (
          <Col xs={24} sm={9}>
            <Form.Item name="Civilite" label="Civilité">
              <Radio.Group
                options={[
                  { value: true, label: 'Monsieur' },
                  { value: false, label: 'Madame' },
                ]}
              />
            </Form.Item>
          </Col>
        )}
        <Col xs={24} sm={estUnProspect ? 12 : 6}>
          <Flex justify="end">
            <Form.Item name="Actif" label="Actif" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Flex>
        </Col>
      </Row>
      {(estUnProspect || membre?.Entreprise || membre?.SIREN) && (
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="Entreprise" label="Entreprise">
              <Input maxLength={255} />
            </Form.Item>
          </Col>
          {estUnProspect && (
            <Col xs={24} sm={12}>
              <Form.Item name="TypeProspect" label="Type de prospect">
                <AutoComplete options={types} maxLength={255} />
              </Form.Item>
            </Col>
          )}
          {estUnProspect && (
            <Col xs={24} sm={12}>
              <Form.Item
                name="SIRET"
                label="SIRET"
                extra="14 chiffres ; exigé par Chorus Pro pour un organisme public. Le SIREN en est tiré."
                rules={[
                  {
                    pattern: /^((\s*\d){14})?\s*$/,
                    message: 'Le SIRET a 14 chiffres',
                  },
                ]}
              >
                <Input
                  maxLength={20}
                  inputMode="numeric"
                  onChange={(e) => {
                    const chiffres = e.target.value.replace(/\s/g, '');
                    form.setFieldValue(
                      'SIREN',
                      /^\d{14}$/.test(chiffres) ? chiffres.slice(0, 9) : '',
                    );
                  }}
                />
              </Form.Item>
            </Col>
          )}
          <Col xs={24} sm={12}>
            <Form.Item
              name="SIREN"
              label="SIREN"
              extra={
                estUnProspect
                  ? 'Tiré du SIRET.'
                  : 'Client entreprise ou association : 9 chiffres, pour la facture électronique.'
              }
              rules={[
                {
                  pattern: /^((\s*\d){9})?\s*$/,
                  message: 'Le SIREN a 9 chiffres',
                },
              ]}
            >
              <Input
                maxLength={15}
                inputMode="numeric"
                disabled={estUnProspect || undefined}
              />
            </Form.Item>
          </Col>
          {estUnProspect && (
            <Col xs={24} sm={12}>
              <NumeroTvaClient surCalcul={() => surModification(true)} />
            </Col>
          )}
        </Row>
      )}
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="Nom"
            label="Nom"
            dependencies={['Entreprise']}
            rules={[
              ({ getFieldValue }) => ({
                validator: (_, valeur?: string) =>
                  valeur?.trim() ||
                  (getFieldValue('Entreprise') as string | undefined)?.trim()
                    ? Promise.resolve()
                    : Promise.reject(
                        new Error(
                          estUnProspect
                            ? "Le nom ou l'entreprise est obligatoire"
                            : 'Le nom est obligatoire',
                        ),
                      ),
              }),
            ]}
          >
            <Input maxLength={255} autoFocus={!membre} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="Prenom" label="Prénom">
            <Input maxLength={255} />
          </Form.Item>
        </Col>
      </Row>
      {/* Naissance, inscription et sortie : membres seulement (pas de prospect) */}
      {!estUnProspect && (
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <ChampDate name="DatedeNaissance" label="Date de naissance" />
          </Col>
          <Col xs={24} sm={8}>
            <ChampDate name="DateInscription" label="Date d'inscription" />
          </Col>
          <Col xs={24} sm={8}>
            <ChampDate name="DateSortie" label="Date de sortie" futurPermis />
          </Col>
        </Row>
      )}
      {/* Rattachements : « Associé à » pour les membres seulement ; un prospect n'a qu'un payeur */}
      <Row gutter={16}>
        {!estUnProspect && (
          <Col xs={24} sm={12}>
            <Form.Item
              name="Famille"
              label="Associé à"
              extra="Fiche de référence à laquelle celle-ci est rattachée."
            >
              {choixMembre()}
            </Form.Item>
          </Col>
        )}
        <Col xs={24} sm={12}>
          <Form.Item
            name="Regroupement"
            label={estUnProspect ? 'Payeur' : 'Facturation à'}
            extra={
              estUnProspect
                ? 'Un autre prospect, facturé à sa place ; ses adresses sont utilisées.'
                : 'Cette personne est facturée, et ses adresses sont utilisées.'
            }
            rules={[
              {
                // Le payeur d'un prospect est un autre prospect, jamais un membre
                validator: (_, valeur?: string | null) =>
                  !estUnProspect ||
                  !valeur ||
                  autres.find((a) => a.value === valeur)?.prospect !== false
                    ? Promise.resolve()
                    : Promise.reject(
                        new Error(
                          "Le payeur d'un prospect doit être un autre prospect",
                        ),
                      ),
              },
            ]}
          >
            {choixMembre(
              // Le payeur déjà choisi reste lisible, même s'il est refusé
              estUnProspect
                ? autres.filter((a) => a.prospect || a.value === payeur)
                : autres,
            )}
          </Form.Item>
        </Col>
      </Row>
      {/* Licence et pièces du dossier : membres seulement */}
      {!estUnProspect && (
        <>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="Licence" label="N° de licence">
                <Input maxLength={255} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item name="DroitImage" valuePropName="checked">
                <Checkbox>Droit à l'image</Checkbox>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="Assurance" valuePropName="checked">
                <Checkbox>Assurance</Checkbox>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="CM" valuePropName="checked">
                <Checkbox>Certificat médical</Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </>
      )}
      <Form.Item name="Notes" label="Notes">
        <Input.TextArea
          autoSize={{ minRows: 3, maxRows: 12 }}
          maxLength={50000}
        />
      </Form.Item>
      {!membre && (
        <Alert
          type="info"
          showIcon
          title="Adresses, contacts, photo et RIB se saisissent une fois la fiche créée."
          style={{ marginBottom: 16 }}
        />
      )}
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Button
        icon={ICONES.enregistrer}
        type="primary"
        htmlType="submit"
        loading={envoi}
      >
        {membre ? 'Enregistrer' : 'Créer la fiche'}
      </Button>
    </Form>
  );
}

/** N° de TVA intracommunautaire d'un prospect : facultatif (client d'un autre pays de l'Union, autoliquidation). */
function NumeroTvaClient({ surCalcul }: { surCalcul: () => void }) {
  const { message } = App.useApp();
  const form = Form.useFormInstance<Saisie>();

  /** Clé officielle du n° de TVA français : (12 + 3 × (SIREN modulo 97)) modulo 97. */
  const calculer = () => {
    const siren = String(form.getFieldValue('SIREN') ?? '').replace(/\s/g, '');

    if (!/^\d{9}$/.test(siren)) {
      message.warning("Saisissez d'abord le SIRET (14 chiffres)");
      return;
    }

    const cle = String((12 + 3 * (Number(siren) % 97)) % 97).padStart(2, '0');
    form.setFieldsValue({ NumTVA: `FR${cle}${siren}` });
    surCalcul();
  };

  return (
    <Form.Item
      label="N° de TVA intracommunautaire"
      htmlFor="NumTVA"
      extra="Facultatif : utile surtout pour un client d'un autre pays de l'Union européenne."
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
