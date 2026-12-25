import {
  Alert,
  App,
  Button,
  Descriptions,
  Flex,
  Input,
  Modal,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { useAdministrateur } from '../connecte';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';

interface Exercice {
  Du: string;
  Au: string;
  Libelle: string;
}

interface Cloture extends Exercice {
  PK_UUID: string;
  Par: string;
  Le: string;
  Rouverte: { Par: string; Le: string; Motif: string } | null;
  Intacte: boolean;
}

interface EtatClotures {
  FinClos: string | null;
  Prochain: (Exercice & { Possible: boolean; Raison: string | null }) | null;
  Clotures: Cloture[];
}

/** Contenu du dossier ; montants en centimes. */
interface Apercu extends Exercice {
  Caisse: {
    Recettes: number;
    Depenses: number;
    Resultat: number;
    Mouvements: number;
    NonVerifies: number;
  };
  Factures: {
    Emises: number;
    TotalEmis: number;
    Avoirs: number;
    TotalAvoirs: number;
    NonSoldees: unknown[];
    TotalNonSolde: number;
  };
  Dons: { Nombre: number; Total: number; SansRecu: number };
}

const eur = (centimes: number) => formaterEuros(centimes / 100);

/** Onglet Paramètres, Clôture : exercices clos (saison de gestion), dossier scellé, réouverture. */
export function ClotureExercices() {
  const administrateur = useAdministrateur();
  const { message, modal } = App.useApp();
  const [etat, setEtat] = useState<EtatClotures>();
  const [erreur, setErreur] = useState<string>();
  const [apercu, setApercu] = useState<Apercu>();
  const [enCours, setEnCours] = useState(false);
  const [rouvrir, setRouvrir] = useState<Cloture>();
  const [motif, setMotif] = useState('');

  const lire = async () => {
    try {
      setEtat(await appeler<EtatClotures>('GET', '/clotures'));
    } catch (e) {
      setErreur(messageErreur(e));
    }
  };

  useEffect(() => {
    void lire();
  }, []);

  const preparer = async () => {
    try {
      setApercu(await appeler<Apercu>('GET', '/clotures/apercu'));
    } catch (e) {
      void message.error(messageErreur(e));
    }
  };

  const cloturer = async (Au: string) => {
    setEnCours(true);

    try {
      setEtat(await appeler<EtatClotures>('POST', '/clotures', { Au }));
      setApercu(undefined);
      void message.success('Exercice clôturé');
    } catch (e) {
      void modal.error({ title: 'Clôture refusée', content: messageErreur(e) });
    } finally {
      setEnCours(false);
    }
  };

  const confirmerReouverture = async () => {
    if (!rouvrir) return;
    setEnCours(true);

    try {
      setEtat(
        await appeler<EtatClotures>(
          'POST',
          `/clotures/${rouvrir.PK_UUID}/reouverture`,
          { Motif: motif },
        ),
      );
      setRouvrir(undefined);
      setMotif('');
      void message.success('Exercice rouvert');
    } catch (e) {
      void message.error(messageErreur(e));
    } finally {
      setEnCours(false);
    }
  };

  if (erreur) return <Alert type="error" title={erreur} />;
  if (!etat) return null;

  const prochain = etat.Prochain;
  const derniere = etat.Clotures.find((c) => !c.Rouverte);

  return (
    <Flex vertical gap={16} style={{ maxWidth: 820 }}>
      <Typography.Paragraph style={{ margin: 0 }}>
        L’exercice suit la saison de gestion (Paramètres, Options). Une fois
        clos, rien de ce qui est daté dedans ne se crée, ne se corrige ni ne se
        retire : mouvements de caisse, règlements, dons. Une erreur se corrige
        dans l’exercice ouvert (avoir, mouvement inverse, datés du jour). Les
        reçus fiscaux et la vérification de la caisse restent possibles.
      </Typography.Paragraph>

      <Alert
        type={etat.FinClos ? 'info' : 'warning'}
        title={
          etat.FinClos
            ? `Exercices clos jusqu’au ${dateFr(etat.FinClos)}`
            : 'Aucun exercice clos'
        }
      />

      {prochain ? (
        <Flex vertical gap={8}>
          <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
            Prochain exercice : {prochain.Libelle}
          </Typography.Title>
          <Typography.Text>
            Du {dateFr(prochain.Du)} au {dateFr(prochain.Au)}
          </Typography.Text>
          {prochain.Raison && (
            <Typography.Text type="secondary">
              {prochain.Raison}
            </Typography.Text>
          )}
          {prochain.Possible && (
            <Flex>
              <Button
                type="primary"
                icon={ICONES.securite}
                disabled={!administrateur || undefined}
                onClick={() => void preparer()}
              >
                Clôturer l’exercice {prochain.Libelle}
              </Button>
            </Flex>
          )}
          {prochain.Possible && !administrateur && (
            <Typography.Text type="secondary">
              Réservé à un administrateur.
            </Typography.Text>
          )}
        </Flex>
      ) : (
        <Typography.Text type="secondary">
          Rien à clôturer : aucune pièce datée.
        </Typography.Text>
      )}

      <Table<Cloture>
        rowKey="PK_UUID"
        size="small"
        pagination={false}
        dataSource={etat.Clotures}
        locale={{ emptyText: 'Aucune clôture' }}
        columns={[
          { title: 'Exercice', dataIndex: 'Libelle' },
          {
            title: 'Période',
            render: (_, c) => `${dateFr(c.Du)} au ${dateFr(c.Au)}`,
          },
          {
            title: 'Clôturé',
            render: (_, c) => `le ${dateFr(c.Le)} par ${c.Par}`,
          },
          {
            title: 'État',
            render: (_, c) => (
              <Flex vertical gap={4} align="start">
                {c.Rouverte ? (
                  <Tag>Rouvert le {dateFr(c.Rouverte.Le)}</Tag>
                ) : (
                  <Tag color="blue">Clos</Tag>
                )}
                {c.Rouverte && (
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    par {c.Rouverte.Par} : {c.Rouverte.Motif}
                  </Typography.Text>
                )}
                {!c.Intacte && <Tag color="red">Dossier modifié ou absent</Tag>}
              </Flex>
            ),
          },
          {
            title: '',
            render: (_, c) => (
              <Flex gap={8} wrap>
                <Button
                  size="small"
                  icon={ICONES.pdf}
                  href={`/api/clotures/${c.PK_UUID}/pdf`}
                  target="_blank"
                >
                  Dossier
                </Button>
                {c.PK_UUID === derniere?.PK_UUID && (
                  <Button
                    size="small"
                    icon={ICONES.inverser}
                    disabled={!administrateur || undefined}
                    onClick={() => setRouvrir(c)}
                  >
                    Rouvrir
                  </Button>
                )}
              </Flex>
            ),
          },
        ]}
      />

      <Modal
        open={!!apercu}
        title={apercu && `Clôturer l’exercice ${apercu.Libelle}`}
        okText="Clôturer"
        okButtonProps={{ loading: enCours }}
        cancelText="Annuler"
        onCancel={() => setApercu(undefined)}
        onOk={() => apercu && void cloturer(apercu.Au)}
        width={600}
      >
        {apercu && (
          <Flex vertical gap={12}>
            <Typography.Text>
              Du {dateFr(apercu.Du)} au {dateFr(apercu.Au)}. Le dossier (PDF)
              est enregistré et scellé ; les pièces de l’exercice sont ensuite
              verrouillées.
            </Typography.Text>
            <Descriptions
              size="small"
              column={1}
              bordered
              items={[
                {
                  label: 'Caisse',
                  children: `${eur(apercu.Caisse.Recettes)} de recettes, ${eur(apercu.Caisse.Depenses)} de dépenses, résultat ${eur(apercu.Caisse.Resultat)}`,
                },
                {
                  label: 'Factures émises',
                  children: `${apercu.Factures.Emises} pour ${eur(apercu.Factures.TotalEmis)} ; ${apercu.Factures.Avoirs} avoir(s) pour ${eur(apercu.Factures.TotalAvoirs)}`,
                },
                {
                  label: 'Non soldées',
                  children: `${apercu.Factures.NonSoldees.length} facture(s), ${eur(apercu.Factures.TotalNonSolde)} restant dus`,
                },
                {
                  label: 'Dons',
                  children: `${apercu.Dons.Nombre} pour ${eur(apercu.Dons.Total)}, dont ${apercu.Dons.SansRecu} sans reçu fiscal`,
                },
              ]}
            />
            {apercu.Caisse.NonVerifies > 0 && (
              <Alert
                type="warning"
                title={`${apercu.Caisse.NonVerifies} mouvement(s) de caisse non vérifié(s)`}
                description="Ils seront figés quand même. Vous pouvez d’abord les vérifier (Caisse)."
              />
            )}
          </Flex>
        )}
      </Modal>

      <Modal
        open={!!rouvrir}
        title={rouvrir && `Rouvrir l’exercice ${rouvrir.Libelle}`}
        okText="Rouvrir"
        okButtonProps={{ loading: enCours, disabled: !motif.trim() }}
        cancelText="Annuler"
        onCancel={() => setRouvrir(undefined)}
        onOk={() => void confirmerReouverture()}
      >
        <Flex vertical gap={8}>
          <Typography.Text>
            Les pièces de l’exercice redeviennent modifiables. Le dossier est
            gardé, marqué « rouvert » avec le motif et vos initiales. Il faudra
            clôturer de nouveau.
          </Typography.Text>
          <Input.TextArea
            aria-label="Motif"
            placeholder="Motif (obligatoire)"
            maxLength={255}
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
          />
        </Flex>
      </Modal>
    </Flex>
  );
}
