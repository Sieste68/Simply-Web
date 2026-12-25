import {
  Alert,
  App,
  Button,
  Checkbox,
  Flex,
  List,
  Modal,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from './api';
import type { ListeColonnes } from './colonnes';
import { ICONES } from './icones';

/**
 * Colonnes de la liste imprimée ou exportée (ListeStandard de 4D) : cochées et ordonnées, retenues pour
 * l'utilisateur connecté sur le serveur.
 */
export function ChoixColonnes({
  liste,
  catalogue,
  defaut,
  surFermeture,
  surImprimer,
  surExporter,
}: {
  liste: ListeColonnes;
  /** Toutes les colonnes proposées, dans l'ordre de la fenêtre. */
  catalogue: { cle: string; titre: string }[];
  /** Colonnes proposées tant que l'utilisateur n'a rien choisi. */
  defaut: string[];
  surFermeture: () => void;
  surImprimer: (cles: string[]) => Promise<void>;
  surExporter: (cles: string[]) => Promise<void>;
}) {
  const { message } = App.useApp();
  const toutes = catalogue.map((c) => c.cle);
  const titre = (cle: string) =>
    catalogue.find((c) => c.cle === cle)?.titre ?? cle;
  /** Ordre affiché : les colonnes retenues dans leur ordre, puis les autres dans l'ordre du catalogue. */
  const ordonner = (retenues: string[]) => {
    const connues = retenues.filter((c) => toutes.includes(c));
    return [...connues, ...toutes.filter((c) => !connues.includes(c))];
  };
  const [ordre, setOrdre] = useState<string[]>();
  const [coches, setCoches] = useState<string[]>([]);
  const [erreur, setErreur] = useState<string>();
  const [action, setAction] = useState<'imprimer' | 'exporter'>();

  const appliquer = (retenues: string[]) => {
    setOrdre(ordonner(retenues));
    setCoches(retenues.filter((c) => toutes.includes(c)));
  };

  useEffect(() => {
    appeler<{ Colonnes: string[] | null }>(
      'GET',
      `/preferences/colonnes/${liste}`,
    )
      .then(({ Colonnes }) => appliquer(Colonnes ?? defaut))
      .catch((e: unknown) => {
        setErreur(messageErreur(e));
        appliquer(defaut);
      });
    // Lu une fois à l'ouverture de la fenêtre
  }, []);

  const retenues = (ordre ?? []).filter((c) => coches.includes(c));

  const deplacer = (cle: string, sens: -1 | 1) => {
    // Échange avec la colonne retenue voisine
    const i = retenues.indexOf(cle);
    const voisine = retenues[i + sens];
    if (!ordre || !voisine) return;
    const suite = [...ordre];
    const a = suite.indexOf(cle);
    const b = suite.indexOf(voisine);
    [suite[a], suite[b]] = [suite[b], suite[a]];
    setOrdre(suite);
  };

  const lancer = async (quoi: 'imprimer' | 'exporter') => {
    setAction(quoi);
    try {
      // Choix retenu même si l'impression échoue ensuite
      await appeler('PUT', `/preferences/colonnes/${liste}`, {
        Colonnes: retenues,
      }).catch(() =>
        message.warning(
          'Choix des colonnes non enregistré pour la prochaine fois',
        ),
      );
      await (quoi === 'imprimer' ? surImprimer : surExporter)(retenues);
    } finally {
      setAction(undefined);
    }
  };

  return (
    <Modal
      open
      title="Colonnes à imprimer ou exporter"
      width={560}
      onCancel={surFermeture}
      footer={
        <Flex gap={8} wrap justify="end">
          <Button onClick={() => appliquer(defaut)}>Colonnes par défaut</Button>
          <Button onClick={surFermeture}>Fermer</Button>
          <Button
            icon={ICONES.exporter}
            disabled={!retenues.length || !!action}
            loading={action === 'exporter'}
            onClick={() => void lancer('exporter')}
          >
            Exporter
          </Button>
          <Button
            type="primary"
            icon={ICONES.imprimer}
            disabled={!retenues.length || !!action}
            loading={action === 'imprimer'}
            onClick={() => void lancer('imprimer')}
          >
            Imprimer
          </Button>
        </Flex>
      }
    >
      {erreur && (
        <Alert
          type="warning"
          showIcon
          title={erreur}
          style={{ marginBottom: 12 }}
        />
      )}
      <Typography.Paragraph type="secondary">
        Cochez les colonnes et réglez leur ordre avec les flèches. Votre choix
        est retenu pour la prochaine fois. Au-delà de 6 colonnes, la liste
        s'imprime en paysage.
      </Typography.Paragraph>
      <Typography.Paragraph>
        {retenues.length} colonne{retenues.length > 1 ? 's' : ''} retenue
        {retenues.length > 1 ? 's' : ''}
        {retenues.length > 6 ? ' (paysage)' : ''}
      </Typography.Paragraph>
      <List
        size="small"
        bordered
        loading={!ordre}
        dataSource={ordre ?? []}
        style={{ maxHeight: 420, overflowY: 'auto' }}
        renderItem={(cle) => {
          const rang = retenues.indexOf(cle);
          return (
            <List.Item
              actions={
                rang < 0
                  ? []
                  : [
                      <Button
                        key="haut"
                        size="small"
                        type="text"
                        aria-label={`Monter ${titre(cle)}`}
                        disabled={rang === 0}
                        onClick={() => deplacer(cle, -1)}
                      >
                        ↑
                      </Button>,
                      <Button
                        key="bas"
                        size="small"
                        type="text"
                        aria-label={`Descendre ${titre(cle)}`}
                        disabled={rang === retenues.length - 1}
                        onClick={() => deplacer(cle, 1)}
                      >
                        ↓
                      </Button>,
                    ]
              }
            >
              <Checkbox
                checked={rang >= 0}
                onChange={(e) =>
                  setCoches((c) =>
                    e.target.checked ? [...c, cle] : c.filter((x) => x !== cle),
                  )
                }
              >
                {rang >= 0 ? `${rang + 1}. ` : ''}
                {titre(cle)}
              </Checkbox>
            </List.Item>
          );
        }}
      />
    </Modal>
  );
}
