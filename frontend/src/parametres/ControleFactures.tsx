import { Alert, Button, Flex, Table, Typography } from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';

interface Controle {
  Controlees: number;
  NonVerifiables: number;
  Anomalies: { IDFacture: string; Problemes: string[] }[];
}

/** Vérifie que les factures émises n'ont pas été modifiées hors du logiciel. */
export function ControleFactures() {
  const [controle, setControle] = useState<Controle>();
  const [erreur, setErreur] = useState<string>();
  const [attente, setAttente] = useState(false);

  const lancer = async () => {
    setAttente(true);
    setErreur(undefined);
    setControle(undefined);

    try {
      setControle(await appeler<Controle>('GET', '/factures/sceaux'));
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setAttente(false);
    }
  };

  return (
    <Flex vertical gap={16} align="start" style={{ maxWidth: 800 }}>
      <Typography.Paragraph style={{ margin: 0 }}>
        Chaque facture reçoit un sceau à son émission. Ce contrôle le recalcule
        avec la facture, ses lignes et son PDF : il signale toute modification
        faite hors du logiciel, ainsi que les numéros manquants. Rien n'est
        modifié.
      </Typography.Paragraph>
      <Button
        type="primary"
        icon={ICONES.securite}
        loading={attente}
        onClick={() => void lancer()}
      >
        Contrôler les factures
      </Button>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {controle && (
        <>
          <Resultat controle={controle} />
          {controle.NonVerifiables > 0 && (
            <Alert
              type="info"
              showIcon
              title={`${controle.NonVerifiables} facture(s) reprises de Simply Asso 4D : leur sceau ne peut être contrôlé que dans 4D.`}
            />
          )}
          {controle.Anomalies.length > 0 && (
            <Table
              rowKey="IDFacture"
              size="small"
              style={{ width: '100%' }}
              pagination={{ defaultPageSize: 50, hideOnSinglePage: true }}
              dataSource={controle.Anomalies}
              columns={[
                { title: 'Facture', dataIndex: 'IDFacture', width: 120 },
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

function Resultat({
  controle: { Anomalies, Controlees },
}: {
  controle: Controle;
}) {
  if (Anomalies.length > 0) {
    return (
      <Alert
        type="error"
        showIcon
        title={`${Anomalies.length} facture(s) à vérifier, sur ${Controlees} contrôlée(s)`}
        description="Comparez-les avec leur PDF ou avec une sauvegarde."
      />
    );
  }

  return (
    <Alert
      type={Controlees > 0 ? 'success' : 'info'}
      showIcon
      title={
        Controlees > 0
          ? `${Controlees} facture(s) contrôlée(s) : aucune anomalie`
          : 'Aucune facture à contrôler'
      }
    />
  );
}
