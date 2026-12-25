import { Alert, App, Button, Flex, Modal, Table, Typography } from 'antd';
import { useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';

interface Ligne {
  Libelle: string;
  Nombre: number;
}

interface RapportReprise {
  Export: string;
  Repris: Ligne[];
  Ignores: Ligne[];
  Avertissements: string[];
  Obstacles: string[];
}

/** Fichiers utiles du dossier export-xdata : xdata.json et les images (les BLOB bruts ne servent pas). */
function fichiersUtiles(liste: FileList): File[] {
  return [...liste].filter(
    (f) =>
      f.name === 'xdata.json' ||
      /(^|\/)images\/[^/]+\.(png|jpe?g)$/i.test(f.webkitRelativePath),
  );
}

function envoyer(chemin: string, fichiers: File[]): Promise<RapportReprise> {
  const corps = new FormData();
  for (const f of fichiers) corps.append('fichiers', f, f.name);
  return appeler<RapportReprise>('POST', `/reprise/xdata${chemin}`, corps);
}

const colonnes = [
  { title: 'Fiches', dataIndex: 'Libelle' },
  { title: 'Nombre', dataIndex: 'Nombre', align: 'right' as const, width: 100 },
];

/**
 * Reprise des fiches XData de Simply Asso (4D) : dossier « export-xdata » écrit par la méthode 4D
 * Export_XData, aperçu, puis reprise. Installation neuve seulement (vérifié par le serveur).
 */
export function Reprise4D() {
  const { message } = App.useApp();
  const champ = useRef<HTMLInputElement>(null);
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [rapport, setRapport] = useState<RapportReprise | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [fait, setFait] = useState(false);
  const [confirmation, setConfirmation] = useState(false);

  const choisir = async (liste: FileList | null) => {
    setRapport(null);
    setErreur(null);
    setFait(false);
    if (!liste?.length) return;
    const utiles = fichiersUtiles(liste);
    setFichiers(utiles);
    setOccupe(true);
    try {
      setRapport(await envoyer('/analyse', utiles));
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setOccupe(false);
      if (champ.current) champ.current.value = '';
    }
  };

  const reprendre = async () => {
    setConfirmation(false);
    setOccupe(true);
    try {
      setRapport(await envoyer('', fichiers));
      setFait(true);
      message.success('Reprise des fiches de 4D terminée');
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setOccupe(false);
    }
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <Typography.Paragraph>
        Reprend les réglages de Simply Asso (4D) : association, facturation,
        options, messagerie (sans le mot de passe), logo, lettres types,
        déconnexion après inactivité et reçus fiscaux, ainsi que les post-it,
        les archives de suppression de membres et les sceaux de 4D. Seulement
        dans une <b>installation neuve</b>, avant toute saisie (le premier
        utilisateur et l'assistant sont permis).
      </Typography.Paragraph>
      <Typography.Paragraph type="secondary">
        Dans 4D, lancez la méthode Export_XData : elle écrit un dossier «
        export-xdata ». Choisissez ce dossier ci-dessous. Rien n'est enregistré
        avant votre confirmation. Ce dossier contient des données sensibles :
        effacez-le une fois la reprise faite.
      </Typography.Paragraph>

      <input
        ref={champ}
        type="file"
        multiple
        hidden
        {...({ webkitdirectory: '' } as Record<string, string>)}
        onChange={(e) => void choisir(e.target.files)}
      />
      <Button
        icon={ICONES.importer}
        loading={occupe && !rapport}
        disabled={occupe || fait}
        onClick={() => champ.current?.click()}
      >
        Choisir le dossier export-xdata
      </Button>

      {erreur && (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 16 }} />
      )}

      {rapport && (
        <Flex vertical gap={16} style={{ marginTop: 16 }}>
          <Typography.Text>
            Export fait par 4D le {dateFr(rapport.Export.slice(0, 10))}.
          </Typography.Text>
          {fait && (
            <Alert
              type="success"
              showIcon
              title="Reprise faite. Rechargez la page pour voir les réglages repris, puis complétez ce qui est signalé ci-dessous."
              action={
                <Button onClick={() => window.location.reload()}>
                  Recharger
                </Button>
              }
            />
          )}
          {!fait &&
            rapport.Obstacles.map((o) => (
              <Alert key={o} type="error" showIcon title={o} />
            ))}
          <Table
            size="small"
            pagination={false}
            rowKey="Libelle"
            columns={colonnes}
            dataSource={rapport.Repris}
            title={() => (fait ? 'Repris' : 'Sera repris')}
          />
          {rapport.Ignores.length > 0 && (
            <Table
              size="small"
              pagination={false}
              rowKey="Libelle"
              columns={colonnes}
              dataSource={rapport.Ignores}
              title={() => 'Non repris (sans usage dans Simply Asso Web)'}
            />
          )}
          {rapport.Avertissements.length > 0 && (
            <Alert
              type="warning"
              showIcon
              title="À vérifier ou à compléter après la reprise"
              description={
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {rapport.Avertissements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              }
            />
          )}
          {!fait && (
            <Flex>
              <Button
                type="primary"
                disabled={rapport.Obstacles.length > 0 || occupe}
                loading={occupe}
                onClick={() => setConfirmation(true)}
              >
                Reprendre ces fiches
              </Button>
            </Flex>
          )}
        </Flex>
      )}

      <Modal
        open={confirmation}
        title="Reprendre les fiches de 4D ?"
        okText="Reprendre"
        cancelText="Annuler"
        onOk={() => void reprendre()}
        onCancel={() => setConfirmation(false)}
      >
        Les réglages saisis dans Simply Asso Web (assistant compris) seront
        remplacés par ceux de 4D. La reprise ne se fait qu'une fois.
      </Modal>
    </div>
  );
}
