import {
  Alert,
  App,
  Button,
  Collapse,
  Flex,
  Modal,
  Segmented,
  Table,
  Tag,
  Typography,
  Upload,
} from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { telechargerCsv } from '../csv';
import { ICONES } from '../icones';

type Action = 'creer' | 'completer' | 'rien' | 'refusee';

interface LigneRapport {
  Numero: number;
  Nom: string;
  Action: Action;
  Fiche: { PK_UUID: string; NomComplet: string } | null;
  Ajouts: string[];
  Avertissements: string[];
  Erreurs: string[];
  Valeurs?: string[];
}

interface RapportImport {
  Encodage: string;
  Separateur: string;
  Titres: string[];
  Colonnes: { Titre: string; Champ: string }[];
  Ignorees: string[];
  Lignes: LigneRapport[];
  Totaux: Record<Action, number>;
  Enregistre: boolean;
}

const ACTIONS: Record<Action, { libelle: string; couleur: string }> = {
  creer: { libelle: 'À créer', couleur: 'green' },
  completer: { libelle: 'À compléter', couleur: 'blue' },
  rien: { libelle: 'Déjà à jour', couleur: 'default' },
  refusee: { libelle: 'Refusée', couleur: 'red' },
};

/** Colonnes du modèle (titres reconnus par le serveur) et une ligne d'exemple. */
const MODELE: [string, string][] = [
  ['Nom', 'MARTIN'],
  ['Prénom', 'Marie'],
  ['Civilité', 'Mme'],
  ['Actif', 'oui'],
  ['Date de naissance', '12/04/1975'],
  ["Date d'inscription", '01/09/2024'],
  ['Date de sortie', ''],
  ['Prospect', 'non'],
  ['Type de prospect', ''],
  ['Entreprise', ''],
  ['SIREN', ''],
  ['Licence', ''],
  ["Droit à l'image", 'oui'],
  ['Assurance', ''],
  ['Certificat médical', ''],
  ['Notes', ''],
  ['Adresse 1', '3 rue Haute'],
  ['Adresse 2', ''],
  ['Code postal', '67000'],
  ['Ville', 'Strasbourg'],
  ['Pays', 'France'],
  ['Tél perso', ''],
  ['Tél mobile', '06 01 02 03 04'],
  ['Tél travail', ''],
  ['Mail perso', 'marie.martin@exemple.fr'],
  ['Mail travail', ''],
  ['Autre', ''],
];

const AIDE = [
  'Première ligne : les titres des colonnes, dans n’importe quel ordre ; une colonne au titre inconnu est ignorée. « Nom » ou « Entreprise » est obligatoire.',
  'Dates : JJ/MM/AAAA. Civilité : M ou Mme (vide : Monsieur). Actif, Prospect, Droit à l’image, Assurance, Certificat médical : oui ou non (Actif vide : oui).',
  'Téléphones et e-mails vérifiés comme dans la fiche ; le premier de chaque sorte devient le principal. Pays vide : France.',
  'Un membre déjà présent (même nom, prénom et code postal, majuscules et accents ignorés) n’est pas recréé : seules ses données vides sont remplies, rien n’est remplacé.',
  'Depuis Excel : « Enregistrer sous », format « CSV UTF-8 ». Fichier de 5 Mo et 5 000 lignes au plus.',
];

function envoyer(
  chemin: string,
  fichier: File,
  champs: Record<string, number> = {},
): Promise<RapportImport> {
  const corps = new FormData();
  for (const [cle, valeur] of Object.entries(champs)) {
    corps.append(cle, String(valeur));
  }
  corps.append('fichier', fichier);
  return appeler<RapportImport>('POST', `/membres/import/${chemin}`, corps);
}

/** Import des membres d'un fichier CSV : aperçu, puis enregistrement des lignes valides. */
export function ImportMembres({
  surFermeture,
  surImport,
}: {
  surFermeture: () => void;
  surImport: () => void;
}) {
  const { message, modal } = App.useApp();
  const [fichier, setFichier] = useState<File>();
  const [rapport, setRapport] = useState<RapportImport>();
  const [erreur, setErreur] = useState<string>();
  const [attente, setAttente] = useState(false);
  const [vue, setVue] = useState<Action | 'toutes'>('toutes');

  const analyser = async (choisi: File) => {
    setFichier(choisi);
    setRapport(undefined);
    setErreur(undefined);
    setVue('toutes');
    setAttente(true);
    try {
      setRapport(await envoyer('analyse', choisi));
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setAttente(false);
    }
  };

  const importer = () => {
    if (!fichier || !rapport) return;
    const { creer, completer } = rapport.Totaux;
    modal.confirm({
      title: 'Importer les membres ?',
      content: [
        creer > 0 &&
          `${creer} fiche${creer > 1 ? 's' : ''} créée${creer > 1 ? 's' : ''}`,
        completer > 0 &&
          `${completer} fiche${completer > 1 ? 's' : ''} existante${completer > 1 ? 's' : ''} complétée${completer > 1 ? 's' : ''}`,
      ]
        .filter(Boolean)
        .join(', ')
        .concat('. Les lignes refusées ne sont pas importées.'),
      okText: 'Importer',
      cancelText: 'Annuler',
      onOk: async () => {
        setAttente(true);
        try {
          const fait = await envoyer('enregistrement', fichier, {
            Creer: creer,
            Completer: completer,
          });
          setRapport(fait);
          setVue('toutes');
          surImport();
          message.success('Import terminé');
        } catch (e) {
          message.error(messageErreur(e));
        } finally {
          setAttente(false);
        }
      },
    });
  };

  const refusees = rapport?.Lignes.filter((l) => l.Action === 'refusee') ?? [];
  const exporterRefusees = () => {
    if (!rapport) return;
    // Mêmes colonnes que le fichier, plus la raison : à corriger puis réimporter
    telechargerCsv(
      'Membres refusés',
      [...rapport.Titres, 'Erreurs (colonne ignorée à l’import)'],
      refusees.map((l) => [
        ...rapport.Titres.map((_t, i) => l.Valeurs?.[i] ?? ''),
        l.Erreurs.join(' ; '),
      ]),
    );
  };

  const lignes =
    rapport?.Lignes.filter((l) => vue === 'toutes' || l.Action === vue) ?? [];
  const aEnregistrer = rapport
    ? rapport.Totaux.creer + rapport.Totaux.completer
    : 0;

  return (
    <Modal
      open
      title="Importer des membres"
      width={1000}
      onCancel={surFermeture}
      mask={{ closable: false }}
      footer={
        <Flex justify="space-between" gap={8} wrap>
          <Button
            icon={ICONES.exporter}
            onClick={() =>
              telechargerCsv(
                'Modèle import membres',
                MODELE.map(([t]) => t),
                [MODELE.map(([, v]) => v)],
              )
            }
          >
            Télécharger le modèle
          </Button>
          <Flex gap={8} wrap>
            <Button onClick={surFermeture}>Fermer</Button>
            {rapport && !rapport.Enregistre && (
              <Button
                type="primary"
                icon={ICONES.importer}
                disabled={aEnregistrer === 0}
                loading={attente}
                onClick={importer}
              >
                Importer {aEnregistrer} ligne{aEnregistrer > 1 ? 's' : ''}
              </Button>
            )}
          </Flex>
        </Flex>
      }
    >
      <Flex vertical gap={16}>
        {!rapport?.Enregistre && (
          <Upload.Dragger
            accept=".csv,.txt,.tsv,text/csv,text/plain"
            showUploadList={false}
            disabled={attente}
            beforeUpload={(f: File) => {
              void analyser(f);
              return false;
            }}
          >
            <Flex vertical align="center" gap={4} style={{ padding: 8 }}>
              <Button icon={ICONES.importer} loading={attente}>
                {fichier ? 'Choisir un autre fichier' : 'Choisir le fichier'}
              </Button>
              <Typography.Text type="secondary">
                ou glissez-le ici. CSV ou texte exporté d’un tableur. Rien n’est
                enregistré avant le bouton « Importer ».
              </Typography.Text>
              {fichier && (
                <Typography.Text strong>{fichier.name}</Typography.Text>
              )}
            </Flex>
          </Upload.Dragger>
        )}

        {!rapport && (
          <Collapse
            size="small"
            items={[
              {
                key: 'aide',
                label: 'Comment préparer le fichier',
                children: (
                  <ul style={{ margin: 0, paddingInlineStart: 20 }}>
                    {AIDE.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        )}

        {erreur && <Alert type="error" showIcon title={erreur} />}

        {rapport && (
          <>
            {rapport.Enregistre && (
              <Alert
                type="success"
                showIcon
                title={`Import terminé : ${rapport.Totaux.creer} fiche(s) créée(s), ${rapport.Totaux.completer} complétée(s).`}
                description={
                  refusees.length > 0
                    ? `${refusees.length} ligne(s) refusée(s), non importée(s) : exportez-les pour les corriger.`
                    : undefined
                }
              />
            )}
            {rapport.Ignorees.length > 0 && (
              <Alert
                type="warning"
                showIcon
                title={`Colonnes ignorées (titre non reconnu) : ${rapport.Ignorees.join(', ')}`}
              />
            )}
            <Typography.Text type="secondary">
              {rapport.Lignes.length} ligne(s) lue(s), encodage{' '}
              {rapport.Encodage}, séparateur « {rapport.Separateur} ». Colonnes
              reconnues : {rapport.Colonnes.map((c) => c.Titre).join(', ')}.
            </Typography.Text>
            <Flex justify="space-between" align="center" gap={8} wrap>
              {/* Sur téléphone, les filtres défilent au lieu de déborder */}
              <div style={{ maxWidth: '100%', overflowX: 'auto' }}>
                <Segmented<Action | 'toutes'>
                  value={vue}
                  onChange={(v) => setVue(v)}
                  options={[
                    {
                      value: 'toutes',
                      label: `Toutes (${rapport.Lignes.length})`,
                    },
                    ...(Object.keys(ACTIONS) as Action[]).map((a) => ({
                      value: a,
                      label: `${ACTIONS[a].libelle} (${rapport.Totaux[a]})`,
                    })),
                  ]}
                />
              </div>
              {refusees.length > 0 && (
                <Button icon={ICONES.exporter} onClick={exporterRefusees}>
                  Exporter les lignes refusées
                </Button>
              )}
            </Flex>
            <Table
              size="small"
              rowKey="Numero"
              dataSource={lignes}
              pagination={{ pageSize: 50, hideOnSinglePage: true }}
              scroll={{ x: 720, y: 360 }}
              columns={[
                { title: 'Ligne', dataIndex: 'Numero', width: 70 },
                { title: 'Nom', dataIndex: 'Nom', width: 220 },
                {
                  title: 'Résultat',
                  dataIndex: 'Action',
                  width: 120,
                  render: (a: Action) => (
                    <Tag color={ACTIONS[a].couleur}>
                      {rapport.Enregistre
                        ? {
                            creer: 'Créée',
                            completer: 'Complétée',
                            rien: 'Déjà à jour',
                            refusee: 'Refusée',
                          }[a]
                        : ACTIONS[a].libelle}
                    </Tag>
                  ),
                },
                {
                  title: 'Détail',
                  render: (_v, l: LigneRapport) => (
                    <Flex vertical gap={2}>
                      {l.Fiche && l.Action !== 'creer' && (
                        <span>Fiche : {l.Fiche.NomComplet}</span>
                      )}
                      {l.Ajouts.length > 0 && (
                        <span>Ajout : {l.Ajouts.join(', ')}</span>
                      )}
                      {l.Avertissements.map((t) => (
                        <Typography.Text key={t} type="warning">
                          {t}
                        </Typography.Text>
                      ))}
                      {l.Erreurs.map((t) => (
                        <Typography.Text key={t} type="danger">
                          {t}
                        </Typography.Text>
                      ))}
                    </Flex>
                  ),
                },
              ]}
            />
          </>
        )}
      </Flex>
    </Modal>
  );
}
