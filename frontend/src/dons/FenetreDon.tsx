import {
  ConfigProvider,
  Alert,
  App,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Segmented,
  Select,
  Spin,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { aujourdhui, ChampDate } from '../dates';
import { ChampsAdresse } from '../membre/ChampsAdresse';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { ICONES } from '../icones';
import { useOptions } from '../options';
import { useFicheVerrouillee } from '../verrou';
import { ChampImputation } from '../paiement';
import type { Don, FicheMembre, MembreListe } from '../types';
import { FORMES, NATURES, NATURES_ENTREPRISE, PAIEMENTS } from './libelles';

type Saisie = Omit<
  Don,
  | 'PK_UUID'
  | 'ID_Don'
  | 'Mouvement'
  | 'Annule'
  | 'Recu'
  | 'RecusAnnules'
  | 'FactureUUID'
> & {
  CodeImputation: string;
};

const VIDE: Saisie = {
  MembreUUID: null,
  Entreprise: false,
  Civilite: '',
  Nom: '',
  Prenom: '',
  FormeJuridique: '',
  SIREN: '',
  Email: '',
  Adresse1: '',
  Adresse2: '',
  CP: '',
  Ville: '',
  Pays: 'France',
  DateDuDon: aujourdhui(),
  Montant: 0,
  Nature: 'numeraire',
  Forme: 'manuel',
  Detail: '',
  TypePaiement: '',
  NumeroCheque: '',
  CodeImputation: '',
};

/** Ajout ou modification d'un don ; `id` : don à relire (depuis la caisse). */
export function FenetreDon({
  don: connu,
  id,
  surFermeture,
  surEnregistrement,
}: {
  don?: Don;
  id?: string;
  surFermeture: () => void;
  surEnregistrement: () => void;
}) {
  const { message } = App.useApp();
  const [don, setDon] = useState(connu);
  const [erreur, setErreur] = useState<string>();
  const options = useOptions();
  /** Nouveau don : imputation du dernier don, à attendre avant d'ouvrir la saisie. */
  const [imputation, setImputation] = useState<string>();

  useEffect(() => {
    if (!id || connu) return;
    appeler<Don>('GET', `/dons/${id}`)
      .then(setDon)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, [id, connu]);

  // Don ouvert ailleurs : consultable, pas modifiable ; relu, la fenêtre repart de la fiche relue
  const [version, setVersion] = useState(0);
  const idDon = don?.PK_UUID ?? id;
  const verrou = useFicheVerrouillee('Dons', idDon, async () => {
    setDon(await appeler<Don>('GET', `/dons/${idDon}`));
    setVersion((v) => v + 1);
  });

  useEffect(() => {
    if (connu || id) return;
    appeler<{ CodeImputation: string }>('GET', '/dons/imputation-proposee')
      .then((r) => setImputation(r.CodeImputation))
      .catch(() => setImputation(''));
  }, [id, connu]);

  if (!connu && !id && imputation === undefined) {
    return <Spin fullscreen />;
  }

  if (id && !don) {
    return erreur ? (
      <Alert type="error" showIcon title={erreur} />
    ) : (
      <Spin fullscreen />
    );
  }

  const fige = !!don?.Mouvement?.Verifie;

  return (
    <FenetreSaisie<Saisie>
      key={version}
      titre={don ? `Don n° ${don.ID_Don}` : 'Nouveau don'}
      largeur={720}
      action={{
        texte: 'Enregistrer',
        icone: ICONES.enregistrer,
        bloque: !verrou.libre,
      }}
      valeurs={
        don
          ? {
              ...VIDE,
              ...don,
              Montant: don.Montant,
              CodeImputation: don.Mouvement?.CodeImputation ?? '',
            }
          : {
              ...VIDE,
              Montant: undefined as unknown as number,
              CodeImputation: imputation ?? '',
            }
      }
      surFermeture={surFermeture}
      enregistrer={async (saisie) => {
        const corps = {
          ...VIDE,
          ...saisie,
          MembreUUID: saisie.MembreUUID ?? null,
        };
        await appeler(
          don ? 'PUT' : 'POST',
          `/dons${don ? `/${don.PK_UUID}` : ''}`,
          corps,
        );
        message.success('Don enregistré');
        surEnregistrement();
      }}
    >
      {verrou.bandeau}
      <ConfigProvider componentDisabled={!verrou.libre}>
        {don?.Annule && (
          <Alert
            type="warning"
            showIcon
            title="Ce don est annulé : il ne se modifie plus."
            style={{ marginBottom: 16 }}
          />
        )}
        {don?.FactureUUID && (
          <Alert
            type="info"
            showIcon
            title="Don venu de la cotisation d'une facture"
            description="Montant, date et paiement viennent des règlements de la facture : ce don ne se modifie pas. Pour le refaire : annuler son reçu s'il en a un, retirer le don, puis le préparer de nouveau depuis la facture."
            style={{ marginBottom: 16 }}
          />
        )}
        {don?.Recu && (
          <Alert
            type="info"
            showIcon
            title={`Reçu fiscal n° ${don.Recu.Numero} délivré`}
            description="Le don ne se modifie plus. Pour le corriger : annuler le reçu depuis la liste (motif demandé), corriger le don, puis délivrer un nouveau reçu."
            style={{ marginBottom: 16 }}
          />
        )}
        <Donateur />
        <ChampsAdresse adresse={don ?? {}} roles={false} />
        {fige && !don?.Annule && (
          <Alert
            type="info"
            showIcon
            title="Mouvement de caisse vérifié"
            description="Montant, date, nature, paiement et imputation ne se modifient plus. Pour corriger, annuler le don depuis la liste, puis le saisir de nouveau."
            style={{ marginBottom: 16 }}
          />
        )}
        <LeDon
          fige={fige}
          enCaisse={don ? !!don.Mouvement : !options?.DonSansCaisse}
        />
      </ConfigProvider>
    </FenetreSaisie>
  );
}

/** Particulier ou entreprise, repris d'un membre si on le choisit. */
function Donateur() {
  const form = Form.useFormInstance<Saisie>();
  const entreprise = Form.useWatch('Entreprise', form) as boolean | undefined;
  const [membres, setMembres] = useState<MembreListe[]>();

  useEffect(() => {
    appeler<MembreListe[]>('GET', '/membres?filtre=tous')
      .then(setMembres)
      .catch(() => setMembres([])); // Saisie à la main toujours possible
  }, []);

  /** Coordonnées du membre recopiées : elles restent modifiables. */
  const reprendre = async (id?: string) => {
    if (!id) return;
    const m = await appeler<FicheMembre>('GET', `/membres/${id}`);
    const adresse =
      m.Adresses.find((a) => a.DefautCourrier) ?? m.Adresses[0] ?? undefined;
    const email =
      m.Contacts.find((c) => c.Nature.includes('Mail') && c.Principal) ??
      m.Contacts.find((c) => c.Nature.includes('Mail'));
    const estEntreprise = !!m.Entreprise;
    form.setFieldsValue({
      Entreprise: estEntreprise,
      Civilite: estEntreprise ? '' : m.Civilite ? 'Monsieur' : 'Madame',
      Nom: estEntreprise ? m.Entreprise : m.Nom,
      Prenom: estEntreprise ? '' : m.Prenom,
      SIREN: m.SIREN,
      Email: email?.Coordonnee ?? '',
      Adresse1: adresse?.Adresse1 ?? '',
      Adresse2: adresse?.Adresse2 ?? '',
      CP: adresse?.CP ?? '',
      Ville: adresse?.Ville ?? '',
      Pays: adresse?.Pays || 'France',
      ...(estEntreprise && {
        Nature: NATURES_ENTREPRISE.some(
          (n) => n.value === form.getFieldValue('Nature'),
        )
          ? form.getFieldValue('Nature')
          : 'numeraire',
      }),
    });
  };

  return (
    <>
      <Form.Item
        name="MembreUUID"
        label="Membre donateur"
        extra="Facultatif : ses coordonnées sont reprises, et restent modifiables ici."
      >
        <Select
          allowClear
          loading={!membres}
          placeholder="Donateur saisi à la main"
          showSearch={{
            filterOption: (texte, option) =>
              sansAccent(option?.label ?? '').includes(sansAccent(texte)),
          }}
          options={membres?.map((m) => ({
            value: m.PK_UUID,
            label: m.NomComplet,
          }))}
          onChange={(id?: string) => void reprendre(id).catch(() => undefined)}
        />
      </Form.Item>
      <Form.Item name="Entreprise" label="Donateur">
        <Segmented
          options={[
            { value: false, label: 'Particulier' },
            { value: true, label: 'Entreprise' },
          ]}
          onChange={(choisi) => {
            if (
              choisi &&
              !NATURES_ENTREPRISE.some(
                (n) => n.value === form.getFieldValue('Nature'),
              )
            ) {
              form.setFieldsValue({ Nature: 'numeraire' });
            }
          }}
        />
      </Form.Item>
      {entreprise ? (
        <>
          <Form.Item
            name="Nom"
            label="Dénomination"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'La dénomination est obligatoire',
              },
            ]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={14}>
              <Form.Item name="FormeJuridique" label="Forme juridique">
                <Input maxLength={100} placeholder="SARL, SAS…" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={10}>
              <Form.Item name="SIREN" label="SIREN">
                <Input maxLength={11} placeholder="9 chiffres" />
              </Form.Item>
            </Col>
          </Row>
        </>
      ) : (
        <Row gutter={16}>
          <Col xs={24} sm={6}>
            <Form.Item name="Civilite" label="Civilité">
              <Select
                options={[
                  { value: '', label: '-' },
                  { value: 'Madame', label: 'Madame' },
                  { value: 'Monsieur', label: 'Monsieur' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={9}>
            <Form.Item
              name="Nom"
              label="Nom"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Le nom est obligatoire',
                },
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={9}>
            <Form.Item name="Prenom" label="Prénom">
              <Input maxLength={255} />
            </Form.Item>
          </Col>
        </Row>
      )}
      <Form.Item
        name="Email"
        label="Adresse e-mail"
        extra="Pour envoyer le reçu fiscal."
      >
        <Input maxLength={255} />
      </Form.Item>
    </>
  );
}

/** Date, montant, nature et paiement ; figés quand le mouvement de caisse est vérifié. */
function LeDon({ fige, enCaisse }: { fige: boolean; enCaisse: boolean }) {
  const form = Form.useFormInstance<Saisie>();
  const entreprise = Form.useWatch('Entreprise', form) as boolean | undefined;
  const nature = Form.useWatch('Nature', form) as Saisie['Nature'] | undefined;
  const paiement = Form.useWatch('TypePaiement', form) as string | undefined;
  const numeraire = nature === 'numeraire';

  return (
    <>
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <ChampDate
            name="DateDuDon"
            label="Date du don"
            desactive={fige}
            rules={[{ required: true, message: 'La date est obligatoire' }]}
          />
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="Montant"
            label={numeraire ? 'Montant' : 'Valeur du don'}
            extra={
              nature === 'autres' && entreprise
                ? "Valeur indiquée par l'entreprise."
                : undefined
            }
            rules={[{ required: true, message: 'Le montant est obligatoire' }]}
          >
            <InputNumber<number>
              disabled={fige || undefined}
              min={0.01}
              precision={2}
              decimalSeparator=","
              controls={false}
              suffix="€"
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item name="Nature" label="Nature du don">
            <Select
              disabled={fige || undefined}
              options={entreprise ? NATURES_ENTREPRISE : NATURES}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="Forme" label="Forme du don">
            <Select options={FORMES} />
          </Form.Item>
        </Col>
      </Row>
      {nature === 'frais' && (
        <Typography.Paragraph type="secondary" style={{ marginTop: -12 }}>
          Gardez les justificatifs des frais et la renonciation écrite du
          bénévole à leur remboursement.
        </Typography.Paragraph>
      )}
      {(nature === 'autres' || nature === 'titres' || nature === 'frais') && (
        <Form.Item
          name="Detail"
          label={
            nature === 'autres' ? 'Biens ou prestations reçus' : 'Précisions'
          }
          rules={[
            {
              required: nature === 'autres',
              whitespace: true,
              message: 'Décrivez ce qui a été reçu (nature et quantité)',
            },
          ]}
        >
          <Input.TextArea maxLength={2000} autoSize={{ minRows: 2 }} />
        </Form.Item>
      )}
      {numeraire && (
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="TypePaiement"
              label="Mode de paiement"
              rules={[
                { required: true, message: 'Choisissez un mode de paiement' },
              ]}
            >
              <Select
                disabled={fige || undefined}
                options={PAIEMENTS.map((value) => ({ value, label: value }))}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            {paiement === 'Chèque' && (
              <Form.Item name="NumeroCheque" label="Numéro du chèque">
                <Input disabled={fige || undefined} maxLength={50} />
              </Form.Item>
            )}
          </Col>
        </Row>
      )}
      {numeraire &&
        (enCaisse ? (
          <Form.Item noStyle>
            {fige ? (
              <Form.Item name="CodeImputation" label="Code d'imputation">
                <Input disabled />
              </Form.Item>
            ) : (
              <ChampImputation />
            )}
          </Form.Item>
        ) : (
          <Typography.Paragraph type="secondary">
            Option « don sans mouvement de caisse » : ce don n'entre pas en
            caisse.
          </Typography.Paragraph>
        ))}
    </>
  );
}

const sansAccent = (texte: string) =>
  texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
