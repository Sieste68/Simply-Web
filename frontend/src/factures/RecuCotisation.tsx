import { Alert, App, Button, Flex, Modal, Spin, Table, Tag } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { FenetreRecu } from '../dons/FenetreRecu';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import type { Don } from '../types';

interface Analyse {
  Montant: number;
  Parts: {
    Annee: number;
    DateDuDon: string;
    Montant: number;
    TypePaiement: string;
  }[];
  Exclu: number;
  Problemes: string[];
  Dons: { PK_UUID: string; ID_Don: string; Montant: number; Recu: boolean }[];
}

/**
 * Reçu fiscal d'une cotisation sans contrepartie : la facture payée donne un don par année de versement,
 * dont le reçu se délivre comme celui de tout don.
 */
export function RecuCotisation({ facture }: { facture: string }) {
  const [ouverte, setOuverte] = useState(false);

  return (
    <>
      <Button icon={ICONES.dons} onClick={() => setOuverte(true)}>
        Reçu fiscal de la cotisation
      </Button>
      {ouverte && (
        <FenetreCotisation
          facture={facture}
          surFermeture={() => setOuverte(false)}
        />
      )}
    </>
  );
}

function FenetreCotisation({
  facture,
  surFermeture,
}: {
  facture: string;
  surFermeture: () => void;
}) {
  const { message } = App.useApp();
  const [analyse, setAnalyse] = useState<Analyse>();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);
  const [recu, setRecu] = useState<Don>();

  const lire = useCallback(() => {
    appeler<Analyse>('GET', `/factures/${facture}/cotisation`)
      .then(setAnalyse)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, [facture]);

  useEffect(lire, [lire]);

  const preparer = async () => {
    setEnvoi(true);
    setErreur(undefined);
    try {
      const a = await appeler<Analyse>(
        'POST',
        `/factures/${facture}/cotisation`,
      );
      setAnalyse(a);
      message.success(
        a.Dons.length > 1 ? 'Dons enregistrés' : 'Don enregistré',
      );
    } catch (e) {
      setErreur(messageErreur(e));
    }
    setEnvoi(false);
  };

  const delivrer = async (id: string) => {
    try {
      setRecu(await appeler<Don>('GET', `/dons/${id}`));
    } catch (e) {
      setErreur(messageErreur(e));
    }
  };

  const prepares = analyse?.Dons.length ?? 0;

  return (
    <Modal
      open
      title="Reçu fiscal de la cotisation"
      width={720}
      onCancel={surFermeture}
      footer={
        <Flex gap={8} justify="end">
          <Button onClick={surFermeture}>Fermer</Button>
          {analyse && !prepares && (
            <Button
              type="primary"
              icon={ICONES.dons}
              loading={envoi}
              disabled={analyse.Problemes.length > 0 || undefined}
              onClick={preparer}
            >
              {analyse.Parts.length > 1
                ? `Enregistrer ${analyse.Parts.length} dons`
                : 'Enregistrer le don'}
            </Button>
          )}
        </Flex>
      }
    >
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      {!analyse && !erreur && (
        <Flex justify="center" style={{ padding: 32 }}>
          <Spin />
        </Flex>
      )}
      {analyse && (
        <>
          <p>
            Part de la cotisation dans cette facture :{' '}
            <strong>{formaterEuros(analyse.Montant)}</strong>. Elle devient un
            don en numéraire par année de versement (la réduction d'impôt compte
            les sommes versées pendant l'année), sans nouveau mouvement de
            caisse : l'argent y est déjà par les règlements.
          </p>
          {analyse.Exclu > 0 && (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
              title={`${formaterEuros(analyse.Exclu)} payés par le CE (participation CE) : sans reçu, le membre ne les a pas versés lui-même. Chèques-vacances et coupons sport comptent comme versés par le membre.`}
            />
          )}
          {!prepares && analyse.Problemes.length > 0 && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="Reçu impossible pour l'instant"
              description={
                <ul style={{ margin: 0, paddingInlineStart: 18 }}>
                  {analyse.Problemes.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              }
            />
          )}
          {!prepares && analyse.Parts.length > 0 && (
            <Table
              size="small"
              pagination={false}
              rowKey="Annee"
              dataSource={analyse.Parts}
              columns={[
                { title: 'Année', dataIndex: 'Annee' },
                {
                  title: 'Dernier versement',
                  render: (_, p) => dateFr(p.DateDuDon),
                },
                { title: 'Paiement', dataIndex: 'TypePaiement' },
                {
                  title: 'Montant',
                  align: 'right',
                  render: (_, p) => formaterEuros(p.Montant),
                },
              ]}
            />
          )}
          {prepares > 0 && (
            <Table
              size="small"
              pagination={false}
              rowKey="PK_UUID"
              dataSource={analyse.Dons}
              columns={[
                { title: 'Don', render: (_, d) => `n° ${d.ID_Don}` },
                {
                  title: 'Montant',
                  align: 'right',
                  render: (_, d) => formaterEuros(d.Montant),
                },
                {
                  title: 'Reçu fiscal',
                  render: (_, d) =>
                    d.Recu ? (
                      <Tag color="green">Délivré</Tag>
                    ) : (
                      <Button
                        size="small"
                        icon={ICONES.emettre}
                        onClick={() => delivrer(d.PK_UUID)}
                      >
                        Délivrer le reçu
                      </Button>
                    ),
                },
              ]}
            />
          )}
          {prepares > 0 && (
            <Alert
              type="info"
              showIcon
              style={{ marginTop: 16 }}
              title="Tant que ces dons existent, la facture ne s'annule plus et ses règlements ne se corrigent plus."
              description="Le reçu s'envoie, s'annule et entre dans le récapitulatif comme celui de tout don (rubrique Dons)."
            />
          )}
        </>
      )}
      {recu && (
        <FenetreRecu
          don={recu}
          surFermeture={() => setRecu(undefined)}
          surDelivrance={() => {
            setRecu(undefined);
            lire();
          }}
        />
      )}
    </Modal>
  );
}
