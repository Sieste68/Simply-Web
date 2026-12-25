import { Alert, Button, Flex, Modal, Progress, Table, Typography } from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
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

type Etape =
  | 'aucune'
  | 'preparation'
  | 'fichiers'
  | 'base'
  | 'pdf'
  | 'sceaux'
  | 'terminee'
  | 'erreur';

interface EtatReprise {
  Etape: Etape;
  Fait: number;
  Total: number;
  Message?: string;
  RienModifie?: boolean;
  Rapport?: RapportReprise;
}

const ETAPES: Record<Etape, string> = {
  aucune: '',
  preparation: 'Préparation…',
  fichiers: 'Enregistrement des photos et des documents…',
  base: 'Écriture des données…',
  pdf: 'Reconstitution des PDF des factures de 4D…',
  sceaux: 'Scellement des factures…',
  terminee: 'Reprise terminée',
  erreur: 'Échec de la reprise',
};

/** Fichiers utiles du dossier export-reprise (mêmes règles que le serveur, qui contrôle de nouveau). */
const UTILE =
  /(^|\/)(manifeste\.json|tables\/[A-Za-z_]+\.json|fichiers\/[^/]+|export-xdata\/xdata\.json|export-xdata\/images\/[^/]+)$/;

/** Paquets envoyés l'un après l'autre (le serveur en accepte 100 fichiers de 50 Mo). */
const PAQUET_FICHIERS = 40;
const PAQUET_OCTETS = 30 * 1024 * 1024;

function paquets(fichiers: File[]): File[][] {
  const liste: File[][] = [];
  let courant: File[] = [];
  let taille = 0;
  for (const f of fichiers) {
    if (
      courant.length &&
      (courant.length >= PAQUET_FICHIERS || taille + f.size > PAQUET_OCTETS)
    ) {
      liste.push(courant);
      courant = [];
      taille = 0;
    }
    courant.push(f);
    taille += f.size;
  }
  if (courant.length) liste.push(courant);
  return liste;
}

const colonnes = [
  { title: 'Données', dataIndex: 'Libelle' },
  { title: 'Nombre', dataIndex: 'Nombre', align: 'right' as const, width: 100 },
];

/**
 * Reprise complète d'une base Simply Asso (4D) : dossier « export-reprise » écrit par la méthode 4D
 * Export_Reprise, envoyé par paquets, aperçu, puis reprise en arrière-plan. Installation neuve seulement.
 */
export function Reprise4D() {
  const champ = useRef<HTMLInputElement>(null);
  const [depot, setDepot] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState<{ Fait: number; Total: number } | null>(
    null,
  );
  const [rapport, setRapport] = useState<RapportReprise | null>(null);
  const [etat, setEtat] = useState<EtatReprise | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState(false);

  const enCours =
    !!etat && !['aucune', 'terminee', 'erreur'].includes(etat.Etape);

  const suivre = useCallback(async () => {
    try {
      const e = await appeler<EtatReprise>('GET', '/reprise/etat');
      setEtat(e);
      return e;
    } catch (e) {
      setErreur(messageErreur(e));
      return null;
    }
  }, []);

  // Une reprise lancée depuis un autre onglet se suit ici aussi
  useEffect(() => {
    void suivre();
  }, [suivre]);

  useEffect(() => {
    if (!enCours) return;
    const minuterie = setInterval(() => void suivre(), 1000);
    return () => clearInterval(minuterie);
  }, [enCours, suivre]);

  const choisir = async (liste: FileList | null) => {
    setRapport(null);
    setErreur(null);
    setEtat(null);
    if (!liste?.length) return;
    const utiles = [...liste].filter((f) => UTILE.test(f.webkitRelativePath));
    if (champ.current) champ.current.value = '';
    if (!utiles.some((f) => f.webkitRelativePath.endsWith('manifeste.json'))) {
      setErreur(
        'Ce dossier ne contient pas manifeste.json : choisissez le dossier « export-reprise » écrit par la méthode 4D Export_Reprise.',
      );
      return;
    }
    try {
      if (depot)
        await appeler('DELETE', `/reprise/depot/${depot}`).catch(
          () => undefined,
        );
      const { Depot } = await appeler<{ Depot: string }>(
        'POST',
        '/reprise/depot',
      );
      setDepot(Depot);
      setEnvoi({ Fait: 0, Total: utiles.length });
      let fait = 0;
      for (const paquet of paquets(utiles)) {
        const corps = new FormData();
        corps.append(
          'chemins',
          JSON.stringify(paquet.map((f) => f.webkitRelativePath)),
        );
        for (const f of paquet) corps.append('fichiers', f, f.name);
        await appeler('POST', `/reprise/depot/${Depot}/fichiers`, corps);
        fait += paquet.length;
        setEnvoi({ Fait: fait, Total: utiles.length });
      }
      setRapport(
        await appeler<RapportReprise>('POST', '/reprise/analyse', { Depot }),
      );
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(null);
    }
  };

  const lancer = async () => {
    setConfirmation(false);
    setErreur(null);
    try {
      setEtat(await appeler<EtatReprise>('POST', '/reprise', { Depot: depot }));
    } catch (e) {
      setErreur(messageErreur(e));
    }
  };

  const fini = etat?.Etape === 'terminee';
  const affiche = fini ? (etat.Rapport ?? rapport) : rapport;

  return (
    <div style={{ maxWidth: 820 }}>
      <Typography.Paragraph>
        Reprend toute la base de Simply Asso (4D) : réglages, utilisateurs,
        membres, activités, factures et règlements, caisse, devis, dons, bureau,
        messages envoyés, photos et documents. Seulement dans une{' '}
        <b>installation neuve</b>, avant toute saisie (le premier utilisateur et
        l'assistant sont permis). La reprise ne se fait qu'une fois, en une
        seule opération : tout ou rien.
      </Typography.Paragraph>
      <Typography.Paragraph type="secondary">
        Dans 4D, lancez la méthode Export_Reprise : elle écrit un dossier «
        export-reprise ». Choisissez ce dossier ci-dessous. Rien n'est
        enregistré avant votre confirmation.
      </Typography.Paragraph>
      <Alert
        type="warning"
        showIcon
        style={{ marginBottom: 16 }}
        title="Le dossier « export-reprise » contient des données personnelles, des IBAN et les mots de passe des utilisateurs, en clair. Gardez-le sur ce poste, ne l'envoyez à personne, et supprimez-le une fois la reprise faite."
      />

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
        loading={!!envoi}
        disabled={!!envoi || enCours || fini}
        onClick={() => champ.current?.click()}
      >
        Choisir le dossier export-reprise
      </Button>

      {envoi && (
        <Flex vertical gap={4} style={{ marginTop: 16 }}>
          <Typography.Text>
            Envoi du dossier : {envoi.Fait} fichier(s) sur {envoi.Total}
          </Typography.Text>
          <Progress
            percent={Math.floor((envoi.Fait / Math.max(envoi.Total, 1)) * 100)}
            status="active"
          />
        </Flex>
      )}

      {erreur && (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 16 }} />
      )}

      {enCours && (
        <Flex vertical gap={8} style={{ marginTop: 16 }}>
          <Typography.Text>{ETAPES[etat.Etape]}</Typography.Text>
          <Progress
            percent={
              etat.Total ? Math.floor((etat.Fait / etat.Total) * 100) : 0
            }
            status="active"
          />
          <Typography.Text type="secondary">
            La reprise continue sur le serveur même si vous fermez cette page
            (quelques minutes pour plusieurs milliers de factures).
          </Typography.Text>
        </Flex>
      )}

      {etat?.Etape === 'erreur' && (
        <Alert
          type="error"
          showIcon
          style={{ marginTop: 16 }}
          title={`La reprise a échoué : ${etat.Message ?? ''}`}
          description={
            etat.RienModifie
              ? 'Rien n’a été enregistré : la base est restée neuve. Corrigez la cause, puis recommencez.'
              : undefined
          }
        />
      )}

      {affiche && !enCours && (
        <Flex vertical gap={16} style={{ marginTop: 16 }}>
          <Typography.Text>
            Export fait par 4D le {dateFr(affiche.Export.slice(0, 10))}.
          </Typography.Text>
          {fini && (
            <Alert
              type="success"
              showIcon
              title="Reprise faite. Rechargez la page pour voir les données reprises, puis complétez ce qui est signalé ci-dessous. Supprimez maintenant le dossier « export-reprise » de ce poste."
              action={
                <Button onClick={() => window.location.reload()}>
                  Recharger
                </Button>
              }
            />
          )}
          {!fini &&
            affiche.Obstacles.map((o) => (
              <Alert key={o} type="error" showIcon title={o} />
            ))}
          <Table
            size="small"
            pagination={false}
            rowKey="Libelle"
            columns={colonnes}
            dataSource={affiche.Repris}
            title={() => (fini ? 'Repris' : 'Sera repris')}
          />
          {affiche.Ignores.length > 0 && (
            <Table
              size="small"
              pagination={false}
              rowKey="Libelle"
              columns={colonnes}
              dataSource={affiche.Ignores}
              title={() => 'Non repris'}
            />
          )}
          {affiche.Avertissements.length > 0 && (
            <Alert
              type="warning"
              showIcon
              title="À vérifier ou à compléter après la reprise"
              description={
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {affiche.Avertissements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              }
            />
          )}
          {!fini && (
            <Flex>
              <Button
                type="primary"
                disabled={affiche.Obstacles.length > 0 || !depot}
                onClick={() => setConfirmation(true)}
              >
                Reprendre ces données
              </Button>
            </Flex>
          )}
        </Flex>
      )}

      <Modal
        open={confirmation}
        title="Reprendre les données de 4D ?"
        okText="Reprendre"
        cancelText="Annuler"
        onOk={() => void lancer()}
        onCancel={() => setConfirmation(false)}
      >
        Les réglages saisis dans Simply Asso Web (assistant compris) seront
        remplacés par ceux de 4D, et toutes les données de 4D seront ajoutées.
        La reprise ne se fait qu'une fois. Les utilisateurs de 4D gardent leur
        mot de passe.
      </Modal>
    </div>
  );
}
