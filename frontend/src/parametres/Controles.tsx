import { Alert, Button, Checkbox, Flex, Form, Table, Typography } from 'antd';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import { CleSceaux } from './CleSceaux';
import { Formulaire } from './Formulaire';
import { VerifierEmpreinte } from './VerifierEmpreinte';

interface Anomalie {
  Cle: string;
  /** Numéro de la facture, ou description du mouvement. */
  Nom: string;
  Problemes: string[];
}

interface Resultat {
  Controles: number;
  NonVerifiables: number;
  Anomalies: Anomalie[];
}

interface ReponseFactures {
  Controlees: number;
  NonVerifiables: number;
  Anomalies: { IDFacture: string; Problemes: string[] }[];
}

interface ReponseCaisse {
  Controles: number;
  NonVerifiables: number;
  Anomalies: { PK_UUID: string; Mouvement: string; Problemes: string[] }[];
}

const lireFactures = async (): Promise<Resultat> => {
  const r = await appeler<ReponseFactures>('GET', '/factures/sceaux');
  return {
    Controles: r.Controlees,
    NonVerifiables: r.NonVerifiables,
    Anomalies: r.Anomalies.map(({ IDFacture, Problemes }) => ({
      Cle: IDFacture,
      Nom: IDFacture,
      Problemes,
    })),
  };
};

const lireCaisse = async (): Promise<Resultat> => {
  const r = await appeler<ReponseCaisse>('GET', '/caisse/sceaux');
  return {
    ...r,
    Anomalies: r.Anomalies.map(({ PK_UUID, Mouvement, Problemes }) => ({
      Cle: PK_UUID,
      Nom: Mouvement,
      Problemes,
    })),
  };
};

interface ReponseRecus {
  Controles: number;
  NonVerifiables: number;
  Anomalies: { Numero: string; Problemes: string[] }[];
}

const lireRecus = async (): Promise<Resultat> => {
  const r = await appeler<ReponseRecus>('GET', '/dons/sceaux');
  return {
    ...r,
    Anomalies: r.Anomalies.map(({ Numero, Problemes }) => ({
      Cle: Numero,
      Nom: Numero,
      Problemes,
    })),
  };
};

/** Vérifie que rien n'a été modifié hors du logiciel. */
export function Controles() {
  return (
    <Flex vertical gap={40} style={{ maxWidth: 800 }}>
      <CleSceaux />
      <VerifierEmpreinte />
      <OptionCorrections />
      <Controle
        titre="Factures"
        bouton="Contrôler les factures"
        nom="facture(s)"
        lire={lireFactures}
        conseil="Comparez-les avec leur PDF ou avec une sauvegarde."
      >
        Chaque facture reçoit un sceau à son émission. Ce contrôle le recalcule
        avec la facture, ses lignes et son PDF : il signale toute modification
        faite hors du logiciel, ainsi que les numéros manquants. Rien n'est
        modifié.
      </Controle>
      <Controle
        titre="Caisse"
        bouton="Contrôler la caisse"
        nom="mouvement(s)"
        lire={lireCaisse}
        conseil="Comparez-les avec leur justificatif ou avec une sauvegarde."
      >
        Chaque mouvement reçoit un sceau quand il est vérifié. Ce contrôle
        signale les mouvements vérifiés qui ont été modifiés ou supprimés hors
        du logiciel.
      </Controle>
      <Controle
        titre="Reçus fiscaux"
        bouton="Contrôler les reçus fiscaux"
        nom="reçu(s)"
        lire={lireRecus}
        conseil="Comparez-les avec leur PDF, le registre des reçus ou une sauvegarde."
      >
        Chaque reçu fiscal reçoit un sceau à sa délivrance. Ce contrôle le
        recalcule avec le reçu et son PDF, et vérifie la suite des numéros et
        les dons couverts : il signale toute modification ou suppression faite
        hors du logiciel. Rien n'est modifié.
      </Controle>
    </Flex>
  );
}

function Controle({
  titre,
  bouton,
  nom,
  lire,
  conseil,
  children,
}: {
  titre: string;
  bouton: string;
  nom: string;
  lire: () => Promise<Resultat>;
  conseil: string;
  children: ReactNode;
}) {
  const [resultat, setResultat] = useState<Resultat>();
  const [erreur, setErreur] = useState<string>();
  const [attente, setAttente] = useState(false);

  const lancer = async () => {
    setAttente(true);
    setErreur(undefined);
    setResultat(undefined);

    try {
      setResultat(await lire());
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setAttente(false);
    }
  };

  const nb = resultat?.Anomalies.length ?? 0;

  return (
    <Flex vertical gap={16} align="start">
      <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
        {titre}
      </Typography.Title>
      <Typography.Paragraph style={{ margin: 0 }}>
        {children}
      </Typography.Paragraph>
      <Button
        type="primary"
        icon={ICONES.securite}
        loading={attente}
        onClick={() => void lancer()}
      >
        {bouton}
      </Button>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {resultat && (
        <>
          {nb > 0 ? (
            <Alert
              type="error"
              showIcon
              title={`À vérifier : ${nb} ${nom} sur ${resultat.Controles}`}
              description={conseil}
            />
          ) : (
            <Alert
              type={resultat.Controles > 0 ? 'success' : 'info'}
              showIcon
              title={
                resultat.Controles > 0
                  ? `${resultat.Controles} ${nom} : aucune anomalie`
                  : 'Rien à contrôler'
              }
            />
          )}
          {resultat.NonVerifiables > 0 && (
            <Alert
              type="info"
              showIcon
              title={`${resultat.NonVerifiables} ${nom} de Simply Asso 4D : leur sceau ne peut être contrôlé que dans 4D.`}
            />
          )}
          {nb > 0 && (
            <Table<Anomalie>
              rowKey="Cle"
              size="small"
              style={{ width: '100%' }}
              pagination={{ defaultPageSize: 50, hideOnSinglePage: true }}
              dataSource={resultat.Anomalies}
              columns={[
                { title: titre, dataIndex: 'Nom', width: 240 },
                {
                  title: 'Problème',
                  render: (_, { Problemes }) =>
                    Problemes.map((texte) => <div key={texte}>{texte}</div>),
                },
              ]}
            />
          )}
        </>
      )}
    </Flex>
  );
}

/**
 * Option (30/12/2026) : modifier, retirer ou inverser un mouvement de caisse est réservé aux administrateurs
 * et aux utilisateurs qui ont le droit « Corrections de la caisse » (rubrique Utilisateurs).
 */
function OptionCorrections() {
  return (
    <div>
      <Typography.Title level={5}>Corrections de la caisse</Typography.Title>
      <Formulaire<{ Restreindre: boolean }> chemin="/parametres/corrections">
        {() => (
          <Form.Item
            name="Restreindre"
            valuePropName="checked"
            extra="Activée : seuls les administrateurs et les utilisateurs qui ont le droit « Corrections de la caisse » (rubrique Utilisateurs) peuvent modifier, retirer ou inverser un mouvement. Les autres peuvent toujours en saisir. Désactivée : tout le monde peut corriger."
          >
            <Checkbox>Réserver les corrections de la caisse</Checkbox>
          </Form.Item>
        )}
      </Formulaire>
    </div>
  );
}
