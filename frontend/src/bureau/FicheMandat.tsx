import {
  ConfigProvider,
  Alert,
  App,
  AutoComplete,
  Button,
  Checkbox,
  Col,
  Divider,
  Flex,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ChampDate, dateFr } from '../dates';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { useFicheVerrouillee } from '../verrou';
import type { CandidatBureau, FicheMandat, Personne } from './types';
import { periodeMandat } from './types';
import { FenetreConvocation } from './Convocation';
import { FenetreDirigeants } from './Dirigeants';
import { DocumentsMandat } from './DocumentsMandat';
import { EtatDeclaration } from './EtatDeclaration';
import { FenetreDeclaration } from './FenetreDeclaration';
import type { LigneEmargement, ReglagesEmargement } from './Emargement';
import { estAssembleeGenerale, imprimerEmargement } from './Emargement';
import type { MembreListe } from '../types';

interface SaisieMandat {
  DateDebut: string | null;
  DateFin: string | null;
  DateAG: string | null;
  Description: string;
  DateDeclaration: string | null;
  DateRecepisse: string | null;
}

const VIDE: SaisieMandat = {
  DateDebut: null,
  DateFin: null,
  DateAG: null,
  Description: '',
  DateDeclaration: null,
  DateRecepisse: null,
};

/** Fiche d'un mandat (« Edition du bureau / comité » de 4D) : dates, description et personnes. */
export function FicheMandatFenetre({
  id,
  surFermeture,
  surChangement,
}: {
  /** Absent : mandat à créer. */
  id?: string;
  surFermeture: () => void;
  surChangement: () => void;
}) {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<SaisieMandat>();
  const [fiche, setFiche] = useState<FicheMandat>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const [ajout, setAjout] = useState(false);
  const [fonction, setFonction] = useState<Personne>();
  const [fonctions, setFonctions] = useState<string[]>([]);
  const [emargement, setEmargement] = useState(false);
  // Date d'AG avant la dernière saisie : le début la suit tant qu'il lui est égal
  const agPrecedente = useRef<string | null>(null);
  const [convocation, setConvocation] = useState(false);
  const [dirigeants, setDirigeants] = useState(false);
  const [declaration, setDeclaration] = useState<Personne>();

  useEffect(() => {
    if (!id) return;
    const annulation = new AbortController();
    appeler<FicheMandat>('GET', `/bureau/${id}`, undefined, annulation.signal)
      .then((lue) => {
        setFiche(lue);
        form.setFieldsValue(lue);
      })
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [id, form]);

  // Relues à chaque ouverture d'une fenêtre de fonction : une fonction libre a pu être ajoutée
  useEffect(() => {
    appeler<string[]>('GET', '/bureau/fonctions')
      .then(setFonctions)
      .catch(() => undefined); // Saisie libre toujours possible
  }, [ajout, fonction]);

  // Mandat ouvert ailleurs : consultable, pas modifiable
  const verrou = useFicheVerrouillee('Bureau', id, async () => {
    const lue = await appeler<FicheMandat>('GET', `/bureau/${id}`);
    setFiche(lue);
    form.setFieldsValue(lue);
  });

  /** Fiche renvoyée par le serveur après une modification. */
  const recevoir = (nouvelle: FicheMandat) => {
    setFiche(nouvelle);
    surChangement();
  };

  const enregistrer = async (saisie: SaisieMandat) => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      const corps = { ...VIDE, ...saisie };
      recevoir(
        await (fiche
          ? appeler<FicheMandat>('PUT', `/bureau/${fiche.PK_UUID}`, corps)
          : appeler<FicheMandat>('POST', '/bureau', corps)),
      );
      message.success(fiche ? 'Mandat enregistré' : 'Mandat créé');
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEnvoi(false);
  };

  const retirer = (p: Personne) =>
    modal.confirm({
      title: `Retirer ${p.Prenom} ${p.Nom} de ce mandat ?`,
      okText: 'Retirer',
      okButtonProps: { danger: true, icon: ICONES.supprimer },
      onOk: async () => {
        try {
          recevoir(
            await appeler<FicheMandat>(
              'DELETE',
              `/bureau/${fiche!.PK_UUID}/personnes/${p.PK_UUID}`,
            ),
          );
        } catch (e) {
          message.error(messageErreur(e));
        }
      },
    });

  return (
    <Modal
      open
      width={820}
      title={
        fiche
          ? `Mandat ${periodeMandat(fiche, dateFr)}`
          : id
            ? 'Mandat'
            : 'Nouveau mandat vide'
      }
      onCancel={surFermeture}
      mask={{ closable: false }}
      footer={<Button onClick={surFermeture}>Fermer</Button>}
    >
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      {fiche && fiche.Chevauchements.length > 0 && (
        <Alert
          type="warning"
          showIcon
          title="Les dates de ce mandat chevauchent celles d'un autre mandat."
          description="Vérifiez la fin du mandat précédent. Ce n'est pas bloquant."
          style={{ marginBottom: 16 }}
        />
      )}
      {fiche && verrou.bandeau}
      <ConfigProvider componentDisabled={!verrou.libre}>
        <Form<SaisieMandat>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={VIDE}
          onFinish={enregistrer}
          // Le message du récépissé dépend de la déclaration : revu dès qu'elle change
          onValuesChange={(
            changees: Partial<SaisieMandat>,
            toutes: SaisieMandat,
          ) => {
            if ('DateDeclaration' in changees)
              void form
                .validateFields(['DateRecepisse'])
                .catch(() => undefined);
            // Le mandat commence le jour de l'AG qui l'élit : début repris tant qu'il suit l'AG
            if (
              'DateAG' in changees &&
              changees.DateAG &&
              (!toutes.DateDebut || toutes.DateDebut === agPrecedente.current)
            )
              form.setFieldValue('DateDebut', changees.DateAG);
            if ('DateAG' in changees)
              agPrecedente.current = changees.DateAG ?? null;
          }}
          disabled={(!!id && !fiche) || undefined}
        >
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <ChampDate
                name="DateDebut"
                label="Début du mandat"
                futurPermis
                extra={
                  fiche
                    ? undefined
                    : 'Le mandat précédent sans date de fin se terminera ce jour-là (passation de pouvoir).'
                }
                rules={[
                  { required: true, message: 'Indiquez la date de début' },
                ]}
              />
            </Col>
            <Col xs={24} sm={8}>
              <ChampDate
                name="DateFin"
                label="Fin du mandat"
                futurPermis
                extra="Vide si elle n'est pas connue."
                dependencies={['DateDebut']}
                rules={[
                  ({ getFieldValue }) => ({
                    validator: (_regle, fin: string | null) => {
                      const debut = getFieldValue('DateDebut') as string | null;
                      return fin && debut && fin < debut
                        ? Promise.reject(
                            new Error('La fin ne peut pas précéder le début'),
                          )
                        : Promise.resolve();
                    },
                  }),
                ]}
              />
            </Col>
            <Col xs={24} sm={8}>
              <ChampDate
                name="DateAG"
                label="AG qui a élu ce bureau"
                futurPermis
                extra="En principe, le jour du début du mandat."
              />
            </Col>
          </Row>
          <Form.Item name="Description" label="Description">
            <Input.TextArea
              autoSize={{ minRows: 1, maxRows: 4 }}
              maxLength={2000}
            />
          </Form.Item>
          <Typography.Text strong>
            Déclaration du changement de dirigeants{' '}
            {fiche && <EtatDeclaration mandat={fiche} />}
          </Typography.Text>
          <Typography.Paragraph type="secondary" style={{ marginBlock: 4 }}>
            Dans les 3 mois qui suivent l'AG, en ligne ou en préfecture (au
            tribunal en Alsace-Moselle). Rien à déclarer si les personnes et les
            fonctions sont les mêmes qu'au mandat précédent, sauf en
            Alsace-Moselle.
          </Typography.Paragraph>
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <ChampDate name="DateDeclaration" label="Déclaré le" />
            </Col>
            <Col xs={24} sm={8}>
              <ChampDate
                name="DateRecepisse"
                label="Récépissé du"
                dependencies={['DateDeclaration']}
                rules={[
                  ({ getFieldValue }) => ({
                    validator: (_regle, recu: string | null) => {
                      const declare = getFieldValue('DateDeclaration') as
                        string | null;
                      if (recu && !declare)
                        return Promise.reject(
                          new Error('Indiquez d’abord la date de déclaration'),
                        );
                      return recu && declare && recu < declare
                        ? Promise.reject(
                            new Error(
                              'Le récépissé ne peut pas précéder la déclaration',
                            ),
                          )
                        : Promise.resolve();
                    },
                  }),
                ]}
              />
            </Col>
          </Row>
          <Flex justify="end">
            <Button
              type="primary"
              htmlType="submit"
              icon={ICONES.enregistrer}
              loading={envoi}
            >
              {fiche ? 'Enregistrer' : 'Créer le mandat'}
            </Button>
          </Flex>
        </Form>
        <Divider />
        <Flex align="center" justify="space-between" gap={8} wrap>
          <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
            {fiche?.Personnes.length
              ? `Dirigeants (${fiche.Personnes.length})`
              : 'Dirigeants'}
          </Typography.Title>
          <Flex gap={8} wrap>
            <Button
              icon={ICONES.imprimer}
              disabled={!fiche?.Personnes.length}
              onClick={() => setDirigeants(true)}
            >
              Liste des dirigeants
            </Button>
            <Button
              icon={ICONES.imprimer}
              disabled={!fiche?.Personnes.length}
              onClick={() => setEmargement(true)}
            >
              Feuille d'émargement
            </Button>
            <Button
              icon={ICONES.envoyer}
              disabled={!fiche}
              title={fiche ? undefined : "Créez d'abord le mandat"}
              onClick={() => setConvocation(true)}
            >
              Convoquer par e-mail
            </Button>
            <Button
              icon={ICONES.ajouter}
              disabled={!fiche || undefined}
              title={fiche ? undefined : "Créez d'abord le mandat"}
              onClick={() => setAjout(true)}
            >
              Ajouter une personne
            </Button>
          </Flex>
        </Flex>
        <Table<Personne>
          rowKey="PK_UUID"
          size="small"
          style={{ marginTop: 12 }}
          dataSource={fiche?.Personnes}
          pagination={false}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: fiche
              ? 'Personne dans ce mandat'
              : 'Créez le mandat pour y ajouter des personnes',
          }}
          columns={[
            { title: 'Fonction', dataIndex: 'Libelle', width: 200 },
            {
              title: 'Nom',
              render: (_, p) => (
                <Flex gap={8} wrap align="center">
                  {[p.Civilite, p.Nom, p.Prenom].filter(Boolean).join(' ')}
                  {p.MembreSupprime && (
                    <Tag title="Nom gardé du jour de la suppression du membre">
                      Membre supprimé
                    </Tag>
                  )}
                </Flex>
              ),
            },
            {
              title: 'Actions',
              align: 'right',
              width: 320,
              render: (_, p) => (
                <>
                  <Button
                    type="link"
                    size="small"
                    icon={ICONES.modifier}
                    onClick={() => setFonction(p)}
                  >
                    Fonction
                  </Button>
                  <Button
                    type="link"
                    size="small"
                    icon={ICONES.modifier}
                    onClick={() => setDeclaration(p)}
                  >
                    Déclaration
                  </Button>
                  <Button
                    type="link"
                    size="small"
                    danger
                    icon={ICONES.supprimer}
                    onClick={() => retirer(p)}
                  >
                    Retirer
                  </Button>
                </>
              ),
            },
          ]}
        />
        {fiche && (
          <>
            <Divider />
            <DocumentsMandat mandat={fiche.PK_UUID} />
          </>
        )}
        {dirigeants && fiche && (
          <FenetreDirigeants
            mandat={fiche.PK_UUID}
            surFermeture={() => setDirigeants(false)}
          />
        )}
        {declaration && fiche && (
          <FenetreDeclaration
            mandat={fiche.PK_UUID}
            personne={declaration}
            surFermeture={() => setDeclaration(undefined)}
            surEnregistrement={recevoir}
          />
        )}
        {convocation && fiche && (
          <FenetreConvocation
            mandat={fiche.PK_UUID}
            surFermeture={() => setConvocation(false)}
          />
        )}
        {emargement && fiche && (
          // Impression seule : permise même quand un autre tient la fiche
          <ConfigProvider componentDisabled={false}>
            <FenetreEmargement
              personnes={fiche.Personnes}
              surFermeture={() => setEmargement(false)}
            />
          </ConfigProvider>
        )}
        {ajout && fiche && (
          <AjoutPersonne
            fiche={fiche}
            fonctions={fonctions}
            surFermeture={() => setAjout(false)}
            surAjout={recevoir}
          />
        )}
        {fonction && fiche && (
          <FenetreSaisie<{ Fonction: string }>
            titre={`Fonction de ${fonction.Prenom} ${fonction.Nom}`}
            valeurs={{ Fonction: fonction.Fonction }}
            enregistrer={async (saisie) =>
              recevoir(
                await appeler<FicheMandat>(
                  'PUT',
                  `/bureau/${fiche.PK_UUID}/personnes/${fonction.PK_UUID}`,
                  saisie,
                ),
              )
            }
            surFermeture={() => setFonction(undefined)}
          >
            <ChampFonction fonctions={fonctions} />
          </FenetreSaisie>
        )}
      </ConfigProvider>
    </Modal>
  );
}

/** Fonction choisie dans la liste ou saisie librement (décision A). */
function ChampFonction({ fonctions }: { fonctions: string[] }) {
  return (
    <Form.Item
      name="Fonction"
      label="Fonction"
      extra="Choisie dans la liste ou saisie librement. Elle s'accorde à l'affichage (Présidente, Trésorière…)."
      rules={[
        {
          required: true,
          whitespace: true,
          message: 'La fonction est obligatoire',
        },
      ]}
    >
      <AutoComplete
        maxLength={100}
        options={fonctions.map((f) => ({ value: f }))}
        showSearch={{
          filterOption: (texte, option) =>
            sansAccent(String(option?.value ?? '')).includes(sansAccent(texte)),
        }}
      />
    </Form.Item>
  );
}

function AjoutPersonne({
  fiche,
  fonctions,
  surFermeture,
  surAjout,
}: {
  fiche: FicheMandat;
  fonctions: string[];
  surFermeture: () => void;
  surAjout: (fiche: FicheMandat) => void;
}) {
  const [candidats, setCandidats] = useState<CandidatBureau[]>();

  useEffect(() => {
    appeler<CandidatBureau[]>('GET', `/bureau/${fiche.PK_UUID}/candidats`)
      .then(setCandidats)
      .catch(() => setCandidats([]));
  }, [fiche.PK_UUID]);

  return (
    <FenetreSaisie<{ MembreUUID: string; Fonction: string }>
      titre="Ajouter une personne"
      valeurs={{}}
      action={{ texte: 'Ajouter', icone: ICONES.ajouter }}
      enregistrer={async (saisie) =>
        surAjout(
          await appeler<FicheMandat>(
            'POST',
            `/bureau/${fiche.PK_UUID}/personnes`,
            saisie,
          ),
        )
      }
      surFermeture={surFermeture}
    >
      <Form.Item
        name="MembreUUID"
        label="Membre"
        extra="Membres sans entreprise, pas encore dans ce mandat."
        rules={[{ required: true, message: 'Choisissez un membre' }]}
      >
        <Select
          loading={!candidats}
          placeholder="Nom ou prénom"
          notFoundContent="Aucun membre à ajouter"
          showSearch={{
            filterOption: (texte, option) =>
              sansAccent(String(option?.title ?? '')).includes(
                sansAccent(texte),
              ),
          }}
          options={candidats?.map((c) => ({
            value: c.PK_UUID,
            title: c.NomComplet,
            label: (
              <>
                {c.NomComplet}{' '}
                {c.DateSortie ? (
                  <Tag>Sorti</Tag>
                ) : c.EstUnProspect ? (
                  <Tag color="blue">Prospect</Tag>
                ) : (
                  !c.Actif && <Tag color="orange">Inactif</Tag>
                )}
              </>
            ),
          }))}
        />
      </Form.Item>
      <ChampFonction fonctions={fonctions} />
    </FenetreSaisie>
  );
}

/** Objets proposés pour la feuille d'émargement ; saisie libre possible. */
const OBJETS = [
  'Réunion du bureau',
  'Réunion du comité de direction',
  "Réunion du conseil d'administration",
  'Assemblée générale',
  'Assemblée générale extraordinaire',
];

/** Réglages de la feuille, puis impression par le navigateur. */
function FenetreEmargement({
  personnes,
  surFermeture,
}: {
  personnes: Personne[];
  surFermeture: () => void;
}) {
  // Pour une assemblée générale : tous les membres (filtre « Membres » de la liste)
  const [membres, setMembres] = useState<MembreListe[]>();
  const [erreurMembres, setErreurMembres] = useState<string>();

  useEffect(() => {
    appeler<MembreListe[]>('GET', '/membres?filtre=membres')
      .then(setMembres)
      .catch((e: unknown) => setErreurMembres(messageErreur(e)));
  }, []);

  /** Personnes à faire signer, selon le type de réunion. */
  const lignes = (reglages: ReglagesEmargement): LigneEmargement[] => {
    if (!estAssembleeGenerale(reglages.Objet ?? '')) {
      return personnes.map((p) => ({
        Nom: [p.Civilite, p.Nom, p.Prenom].filter(Boolean).join(' '),
        Fonction: p.Libelle,
      }));
    }

    if (!membres) {
      throw new Error(
        erreurMembres ?? 'La liste des membres n’est pas encore chargée',
      );
    }

    // Fonction rappelée pour les membres du bureau
    const fonctions = new Map(
      personnes.flatMap((p) =>
        p.MembreUUID ? [[p.MembreUUID, p.Libelle]] : [],
      ),
    );
    return membres
      .filter((m) => reglages.AvecInactifs || m.Actif)
      .map((m) => ({
        Nom: m.NomComplet,
        Fonction: fonctions.get(m.PK_UUID) ?? '',
      }))
      .sort((a, b) => a.Nom.localeCompare(b.Nom, 'fr'));
  };

  return (
    <FenetreSaisie<ReglagesEmargement>
      titre="Feuille d'émargement"
      valeurs={{
        Objet: OBJETS[0],
        Date: null,
        Lieu: '',
        LignesVides: 0,
        AvecInactifs: true,
      }}
      action={{ texte: 'Imprimer', icone: ICONES.imprimer }}
      enregistrer={async (saisie) => {
        const reglages = {
          ...saisie,
          Date: saisie.Date ?? null,
          Lieu: saisie.Lieu ?? '',
          LignesVides: saisie.LignesVides ?? 0,
          AvecInactifs: saisie.AvecInactifs ?? true,
        };
        await imprimerEmargement(lignes(reglages), reglages);
      }}
      surFermeture={surFermeture}
    >
      <Form.Item name="Objet" label="Titre de la feuille">
        <AutoComplete
          maxLength={150}
          options={OBJETS.map((o) => ({ value: o }))}
        />
      </Form.Item>
      <QuiSigne
        personnes={personnes.length}
        membres={membres}
        erreur={erreurMembres}
      />
      <ChampDate
        name="Date"
        label="Date de la réunion"
        futurPermis
        extra="Vide : une ligne à remplir à la main."
      />
      <Form.Item
        name="Lieu"
        label="Lieu"
        extra="Vide : une ligne à remplir à la main."
      >
        <Input maxLength={150} />
      </Form.Item>
      <Form.Item
        name="LignesVides"
        label="Lignes vides en plus"
        extra="Pour les invités ou les personnes qui ne sont pas sur la liste."
      >
        <InputNumber min={0} max={30} precision={0} style={{ width: 120 }} />
      </Form.Item>
    </FenetreSaisie>
  );
}

/** Rappelle qui figurera sur la feuille : le mandat, ou tous les membres pour une assemblée générale. */
function QuiSigne({
  personnes,
  membres,
  erreur,
}: {
  personnes: number;
  membres?: MembreListe[];
  erreur?: string;
}) {
  const form = Form.useFormInstance<ReglagesEmargement>();
  const objet = Form.useWatch('Objet', form) ?? '';
  const avecInactifs = Form.useWatch('AvecInactifs', form) ?? true;

  if (!estAssembleeGenerale(objet)) {
    return (
      <Typography.Paragraph>
        Les {personnes} personne(s) du mandat, chacune avec sa fonction et une
        case pour signer.
      </Typography.Paragraph>
    );
  }

  const actifs = membres?.filter((m) => m.Actif).length ?? 0;
  const nombre = avecInactifs ? (membres?.length ?? 0) : actifs;
  return (
    <>
      {erreur ? (
        <Alert type="error" showIcon title={erreur} />
      ) : (
        <Alert
          type="info"
          showIcon
          title={
            membres
              ? `Assemblée générale : tous les membres signent (${nombre}).`
              : 'Chargement de la liste des membres…'
          }
          description="Membres de la liste « Membres » : ni les prospects, ni les anciens membres. La fonction des membres du bureau est rappelée."
        />
      )}
      <Form.Item
        name="AvecInactifs"
        valuePropName="checked"
        style={{ marginTop: 12 }}
      >
        <Checkbox>
          Avec les membres inactifs ({(membres?.length ?? 0) - actifs})
        </Checkbox>
      </Form.Item>
    </>
  );
}

const sansAccent = (texte: string) =>
  texte.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('fr-FR');
