import {
  Alert,
  App,
  Checkbox,
  Form,
  Input,
  Select,
  Spin,
  Typography,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampDate, dateFr } from '../dates';
import { Formulaire, ZoneAdministrateur } from './Formulaire';
import type { Presentes } from './Images';
import { Image } from './Images';

interface TypeOrganisme {
  Code: string;
  InteretGeneral: boolean;
  Particuliers: string | null;
  Entreprises: string | null;
  Obligatoires: string[];
  Facultatives: string[];
  /** Réduction d'IFI (article 978) : permise, interdite, ou selon l'organisme. */
  IFI: 'oui' | 'non' | 'selon';
  ConditionIFI: string;
}

interface Saisie {
  Pays: string;
  Objet: string;
  TypeOrganisme: string;
  TypeAutre: string;
  DateDecret: string;
  DatePublication: string;
  DateArrete: string;
  DateAgrement: string;
  Article200: boolean;
  Article978: boolean;
  Article238: boolean;
  SignataireNom: string;
  SignataireQualite: string;
  DroitConfirme: boolean;
}

type Fiche = Saisie & {
  /** Celui de Paramètres, Association (rappelé ici, non modifiable). */
  NumeroRNA: string;
  Manques: string[];
  Confirmation: { Par: string; Date: string } | null;
  /** Vérification mensuelle des modèles sur impots.gouv.fr. */
  Veille: { Date: string | null; Changements: string[]; Coupee?: boolean };
};

const DATES = [
  ['DateDecret', "Date du décret de reconnaissance d'utilité publique"],
  ['DatePublication', 'Date de publication au Journal officiel'],
  ['DateArrete', "Date de l'arrêté"],
  ['DateAgrement', "Date de l'agrément"],
] as const;

/** Mentions de l'organisme sur les reçus fiscaux (modèles 11580*05 et 16216*03). */
export function RecusFiscaux() {
  const { message } = App.useApp();
  const [types, setTypes] = useState<TypeOrganisme[]>();
  const [fiche, setFiche] = useState<Fiche>();
  const [presentes, setPresentes] = useState<Presentes>();

  const relire = useCallback(() => {
    appeler<Fiche>('GET', '/parametres/recus-fiscaux')
      .then(setFiche)
      .catch((e: unknown) => message.error(messageErreur(e)));
    appeler<Presentes>('GET', '/parametres/images')
      .then(setPresentes)
      .catch(() => undefined);
  }, [message]);

  useEffect(() => {
    appeler<TypeOrganisme[]>('GET', '/parametres/recus-fiscaux/organismes')
      .then(setTypes)
      .catch(() => setTypes([]));
    relire();
  }, [relire]);

  if (!types) return <Spin />;

  return (
    <>
      <Typography.Paragraph type="secondary" style={{ maxWidth: 640 }}>
        Ces mentions sont imprimées sur les reçus. Le nom, l'adresse et le SIRET
        viennent de l'onglet Association. Seule l'association peut savoir si ses
        donateurs ont droit à une réduction d'impôt : en cas de doute, elle peut
        le demander à l'administration (rescrit fiscal).
      </Typography.Paragraph>
      {fiche &&
        (fiche.Manques.length > 0 ? (
          <Alert
            type="warning"
            showIcon
            title="Aucun reçu fiscal ne pourra être délivré tant qu'il manque :"
            description={fiche.Manques.join(', ')}
            style={{ marginBottom: 16, maxWidth: 640 }}
          />
        ) : (
          <Alert
            type="success"
            showIcon
            title="Les reçus fiscaux pourront être délivrés."
            style={{ marginBottom: 16, maxWidth: 640 }}
          />
        ))}
      {fiche?.Veille.Changements.map((c) => (
        <Alert
          key={c}
          type="warning"
          showIcon
          title={c}
          style={{ marginBottom: 16, maxWidth: 640 }}
        />
      ))}
      {fiche && (
        <Typography.Paragraph type="secondary" style={{ maxWidth: 640 }}>
          {fiche.Veille.Coupee
            ? "Vérification des modèles officiels sur impots.gouv.fr coupée par le réglage de l'installation."
            : `Modèles officiels vérifiés chaque mois sur impots.gouv.fr (rien n'est envoyé)${
                fiche.Veille.Date
                  ? ` ; dernière vérification le ${dateFr(fiche.Veille.Date)}.`
                  : ' ; pas encore vérifiés.'
              }`}
        </Typography.Paragraph>
      )}
      <Formulaire<Saisie>
        chemin="/parametres/recus-fiscaux"
        lire={(reponse) => {
          const {
            Manques: _,
            Confirmation: __,
            Veille: ___,
            NumeroRNA: ____,
            ...saisie
          } = reponse as Fiche;
          return saisie;
        }}
        // Zone masquée ou date effacée : vide pour le serveur
        preparer={(saisie) => ({
          ...saisie,
          TypeAutre: saisie.TypeAutre ?? '',
          ...Object.fromEntries(
            DATES.map(([zone]) => [zone, saisie[zone] ?? '']),
          ),
        })}
        surEnregistrement={relire}
      >
        {() => <Zones types={types} fiche={fiche} />}
      </Formulaire>
      {presentes && (
        <div style={{ marginTop: 32, maxWidth: 640 }}>
          <ZoneAdministrateur avis={false}>
            <Image
              nom="signature"
              titre="Signature"
              article="la signature"
              aide="Facultative : imprimée sur les reçus, sous le nom du signataire. Sans elle, le reçu se signe à la main."
              presente={presentes.signature}
              surChangement={async () => relire()}
            />
          </ZoneAdministrateur>
        </div>
      )}
    </>
  );
}

function Zones({ types, fiche }: { types: TypeOrganisme[]; fiche?: Fiche }) {
  const form = Form.useFormInstance<Saisie>();
  const code = Form.useWatch('TypeOrganisme', form) as string | undefined;
  const type = types.find((t) => t.Code === code);
  const zones = [...(type?.Obligatoires ?? []), ...(type?.Facultatives ?? [])];
  const texte = (t: TypeOrganisme) => t.Particuliers ?? t.Entreprises ?? '';

  return (
    <>
      <Form.Item
        label="Numéro RNA"
        extra="À saisir ou modifier dans Paramètres, Association. Le SIREN, tiré du SIRET, est imprimé à sa place s'il existe."
      >
        <Typography.Text>{fiche?.NumeroRNA || 'Non saisi'}</Typography.Text>
      </Form.Item>
      <Form.Item name="Pays" label="Pays du siège">
        <Input maxLength={30} style={{ width: 260 }} />
      </Form.Item>
      <Form.Item
        name="Objet"
        label="Objet de l'association"
        extra="Aussi explicite que possible : il doit montrer le caractère de l'association (sportif, culturel, social…)."
      >
        <Input.TextArea maxLength={500} autoSize={{ minRows: 2 }} />
      </Form.Item>
      <Form.Item name="TypeOrganisme" label="Type d'organisme">
        <Select
          showSearch={{
            filterOption: (saisi, option) =>
              String((option as { title?: string } | undefined)?.title ?? '')
                .toLowerCase()
                .includes(saisi.toLowerCase()),
          }}
          options={[
            {
              label: "Œuvre ou organisme d'intérêt général",
              options: types
                .filter((t) => t.InteretGeneral)
                .map((t) => ({
                  value: t.Code,
                  label: texte(t),
                  title: texte(t),
                })),
            },
            {
              label: 'Autres organismes',
              options: types
                .filter((t) => !t.InteretGeneral)
                .map((t) => ({
                  value: t.Code,
                  label: texte(t),
                  title: texte(t),
                })),
            },
          ]}
          onChange={(nouveau: string) => {
            const choisi = types.find((t) => t.Code === nouveau);
            // Un article que le type ne permet pas est décoché
            form.setFieldsValue({
              ...(!choisi?.Particuliers && {
                Article200: false,
                Article978: false,
              }),
              ...(choisi?.IFI === 'non' && { Article978: false }),
              ...(!choisi?.Entreprises && { Article238: false }),
            });
          }}
        />
      </Form.Item>
      {type && (!type.Particuliers || !type.Entreprises) && (
        <Typography.Paragraph type="secondary" style={{ marginTop: -12 }}>
          Ce type ne figure que sur le reçu des{' '}
          {type.Particuliers ? 'particuliers' : 'entreprises'}.
        </Typography.Paragraph>
      )}
      {zones.includes('TypeAutre') && (
        <Form.Item
          name="TypeAutre"
          label="Précisez"
          rules={[{ required: true, whitespace: true, message: 'À préciser' }]}
        >
          <Input maxLength={200} placeholder="Collectivité locale, GIP…" />
        </Form.Item>
      )}
      {DATES.filter(([zone]) => zones.includes(zone)).map(([zone, label]) => (
        <ChampDate
          key={zone}
          name={zone}
          label={
            type?.Facultatives.includes(zone)
              ? `${label} (le cas échéant)`
              : label
          }
          style={{ maxWidth: 260 }}
        />
      ))}
      <Form.Item
        label="Réductions d'impôt auxquelles ouvrent droit les dons reçus par l'association"
        extra={
          <>
            Article 200 pour les dons des particuliers, article 238 bis pour
            ceux des entreprises. Chaque don n'en utilise qu'une, selon son
            donateur.
            <br />
            {type?.IFI === 'selon'
              ? `Article 978 (IFI) : ${type.ConditionIFI}`
              : "L'article 978 (impôt sur la fortune immobilière) est réservé par la loi à une liste d'organismes : il n'est proposé que pour eux."}
          </>
        }
      >
        <Form.Item name="Article200" valuePropName="checked" noStyle>
          <Checkbox disabled={!type?.Particuliers || undefined}>
            Article 200 (particuliers, impôt sur le revenu)
          </Checkbox>
        </Form.Item>
        <br />
        <Form.Item name="Article978" valuePropName="checked" noStyle>
          <Checkbox
            disabled={!type?.Particuliers || type.IFI === 'non' || undefined}
          >
            Article 978 (particuliers, fortune immobilière)
          </Checkbox>
        </Form.Item>
        <br />
        <Form.Item name="Article238" valuePropName="checked" noStyle>
          <Checkbox disabled={!type?.Entreprises || undefined}>
            Article 238 bis (entreprises)
          </Checkbox>
        </Form.Item>
      </Form.Item>
      <Form.Item
        name="SignataireNom"
        label="Signataire"
        extra="Président, trésorier ou personne habilitée à encaisser les dons."
      >
        <Input maxLength={100} placeholder="Prénom et nom" />
      </Form.Item>
      <Form.Item name="SignataireQualite" label="Qualité du signataire">
        <Input maxLength={100} placeholder="Président, trésorière…" />
      </Form.Item>
      <Form.Item
        name="DroitConfirme"
        valuePropName="checked"
        extra={
          fiche?.Confirmation
            ? `Confirmé le ${dateFr(fiche.Confirmation.Date)} par ${fiche.Confirmation.Par}.`
            : "Délivrer sciemment un reçu sans y avoir droit expose l'association à une amende (article 1740 A du code général des impôts)."
        }
      >
        <Checkbox>
          L'association certifie que les dons qu'elle reçoit ouvrent droit aux
          réductions d'impôt cochées.
        </Checkbox>
      </Form.Item>
    </>
  );
}
