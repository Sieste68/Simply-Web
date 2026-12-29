import {
  Alert,
  App,
  Button,
  DatePicker,
  Flex,
  Modal,
  Table,
  Tag,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { CaseCopieAssociation, copieDeDepart } from '../CopieAssociation';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import type { PreparationEnvoi } from '../types';
import {
  attenteAvant,
  douzeDerniersMois,
  LOT,
  PAUSE,
  PAUSE_LOT,
} from './rythmeEnvois';

/** Reçu en vigueur délivré pendant la période (`GET /dons/recus/envois`). */
interface RecuAEnvoyer {
  PK_UUID: string;
  Numero: string;
  DateEmission: string;
  Donateur: string;
  Entreprise: boolean;
  Montant: number;
  /** Don qui sert aux routes d'envoi. */
  Don: string;
  Email: string;
  DernierEnvoi: string | null;
}

type Etat =
  | { genre: 'encours' }
  | { genre: 'envoye' }
  | { genre: 'erreur'; message: string };

/** Avancement d'un envoi groupé, montré pendant qu'il dure. */
interface Avancement {
  Faits: number;
  Total: number;
  /** Fin de la pause longue en cours (ms), sinon null. */
  PauseJusqua: number | null;
}

/** Durée d'un envoi de `n` messages, en clair (attentes seulement). */
function duree(n: number): string {
  let ms = 0;

  for (let i = 0; i < n; i++) {
    ms += attenteAvant(i);
  }

  const s = Math.ceil(ms / 1000);
  return s < 60
    ? `environ ${Math.max(s, 1)} s`
    : `environ ${Math.ceil(s / 60)} min`;
}

/**
 * Envoi groupé des reçus fiscaux par e-mail (demandé le 22/12/2026) : un message par reçu, l'un après l'autre,
 * par la même route que l'envoi d'un seul reçu (même texte, même trace, refus si le reçu a été annulé).
 */
export function EnvoiRecus({ surFermeture }: { surFermeture: () => void }) {
  const { message, modal } = App.useApp();
  // Même période que le compteur de la liste des dons
  const [periode, setPeriode] = useState(douzeDerniersMois);
  const [donnees, setDonnees] = useState<{
    MessagerieReglee: boolean;
    Recus: RecuAEnvoyer[];
    CopieAssociation: boolean;
    EmailAssociation: string;
  }>();
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();
  const [choix, setChoix] = useState<string[]>([]);
  const [etats, setEtats] = useState<Record<string, Etat>>({});
  const [envoi, setEnvoi] = useState(false);
  // Copie cachée à l'association : une par reçu (chaque PDF est différent)
  const [copie, setCopie] = useState(false);
  const arret = useRef(false);
  const [avancement, setAvancement] = useState<Avancement>();
  const [maintenant, setMaintenant] = useState(() => Date.now());

  // Compte à rebours de la pause longue
  useEffect(() => {
    if (!avancement?.PauseJusqua) return;
    const minuterie = window.setInterval(() => setMaintenant(Date.now()), 500);
    return () => window.clearInterval(minuterie);
  }, [avancement?.PauseJusqua]);

  const lire = async (p = periode, garder = false) => {
    setChargement(true);

    try {
      const lues = await appeler<{
        MessagerieReglee: boolean;
        Recus: RecuAEnvoyer[];
        CopieAssociation: boolean;
        EmailAssociation: string;
      }>('GET', `/dons/recus/envois?${new URLSearchParams(p).toString()}`);
      setDonnees(lues);
      setErreur(undefined);

      // Par défaut : ceux qui ont une adresse et ne sont jamais partis
      if (!garder) {
        setCopie(copieDeDepart(lues));
        setChoix(
          lues.Recus.filter((r) => r.Email && !r.DernierEnvoi).map(
            (r) => r.PK_UUID,
          ),
        );
      }
    } catch (e) {
      setDonnees(undefined);
      setErreur(messageErreur(e));
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    void lire();
    // Première lecture ; ensuite à chaque changement de période
  }, []);

  const recus = donnees?.Recus ?? [];
  const envoyables = recus.filter((r) => r.Email);
  const choisis = envoyables.filter((r) => choix.includes(r.PK_UUID));
  const reglee = donnees?.MessagerieReglee ?? false;

  /** Attend `ms`, mais rend la main dès qu'un arrêt est demandé. */
  const attendre = async (ms: number) => {
    const fin = Date.now() + ms;

    while (Date.now() < fin && !arret.current) {
      await new Promise((suite) =>
        window.setTimeout(suite, Math.min(250, fin - Date.now())),
      );
    }
  };

  /**
   * Un reçu à la fois, 3 s d'écart, 30 s de pause toutes les 30 ; arrêt à la première erreur
   * (souvent la messagerie elle-même) ou à la demande.
   */
  const envoyer = async () => {
    arret.current = false;
    setEnvoi(true);
    let partis = 0;
    const liste = choisis;
    setAvancement({ Faits: 0, Total: liste.length, PauseJusqua: null });

    for (const [i, r] of liste.entries()) {
      const attente = attenteAvant(i);

      if (attente === PAUSE_LOT) {
        setMaintenant(Date.now());
        setAvancement((a) => a && { ...a, PauseJusqua: Date.now() + attente });
      }

      await attendre(attente);
      setAvancement((a) => a && { ...a, PauseJusqua: null });

      if (arret.current) break;

      setEtats((e) => ({ ...e, [r.PK_UUID]: { genre: 'encours' } }));

      try {
        const chemin = `/dons/${r.Don}/recu/envoi`;
        const { Destinataire, Objet, Texte } = await appeler<PreparationEnvoi>(
          'GET',
          chemin,
        );
        await appeler('POST', chemin, {
          Destinataire,
          Objet,
          Texte,
          CopieAssociation: copie,
        });
        partis++;
        setAvancement((a) => a && { ...a, Faits: partis });
        setEtats((e) => ({ ...e, [r.PK_UUID]: { genre: 'envoye' } }));
        setChoix((c) => c.filter((x) => x !== r.PK_UUID));
      } catch (e) {
        setEtats((x) => ({
          ...x,
          [r.PK_UUID]: { genre: 'erreur', message: messageErreur(e) },
        }));
        break;
      }
    }

    setEnvoi(false);
    setAvancement(undefined);
    await lire(periode, true);
    // La date relue remplace « à l'instant » ; les erreurs restent affichées
    setEtats((e) =>
      Object.fromEntries(
        Object.entries(e).filter(([, x]) => x.genre === 'erreur'),
      ),
    );

    if (partis) {
      message.success(partis > 1 ? `${partis} reçus envoyés` : 'Reçu envoyé');
    }
  };

  const confirmer = () =>
    modal.confirm({
      title:
        choisis.length > 1
          ? `Envoyer ${choisis.length} reçus par e-mail ?`
          : 'Envoyer ce reçu par e-mail ?',
      content: `Un message par donateur, avec son reçu en pièce jointe, à l'adresse e-mail de son don. Texte : la lettre type des reçus (Paramètres, Lettres types), sinon un court remerciement. Les messages partent l'un après l'autre ; l'envoi s'arrête à la première erreur. Durée : ${duree(choisis.length)}, page ouverte.`,
      okText: 'Envoyer',
      okButtonProps: { icon: ICONES.envoyer },
      cancelText: 'Retour',
      onOk: () => {
        void envoyer();
      },
    });

  const erreurs = Object.entries(etats).filter(
    (e): e is [string, Extract<Etat, { genre: 'erreur' }>] =>
      e[1].genre === 'erreur',
  );

  return (
    <Modal
      open
      width={960}
      title="Envoyer les reçus fiscaux par e-mail"
      footer={null}
      onCancel={envoi ? undefined : surFermeture}
      closable={!envoi}
      mask={{ closable: false }}
    >
      <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
        Reçus en vigueur délivrés pendant la période. Sont cochés d'office ceux
        qui ont une adresse e-mail et n'ont jamais été envoyés. Un message
        toutes les {PAUSE / 1000} secondes, et une pause de {PAUSE_LOT / 1000}{' '}
        secondes tous les {LOT} messages.
      </Typography.Paragraph>
      <Flex justify="space-between" align="center" gap={8} wrap>
        <DatePicker.RangePicker
          aria-label="Période de délivrance"
          allowClear={false}
          disabled={envoi}
          format={['DD/MM/YYYY', 'DDMMYYYY', 'D/M/YYYY']}
          style={{ width: 260 }}
          value={[dayjs(periode.du), dayjs(periode.au)]}
          presets={[
            {
              label: 'Les 12 derniers mois',
              value: [
                dayjs(douzeDerniersMois().du),
                dayjs(douzeDerniersMois().au),
              ],
            },
            {
              label: 'Cette année',
              value: [dayjs().startOf('year'), dayjs().endOf('year')],
            },
            {
              label: "L'année dernière",
              value: [
                dayjs().subtract(1, 'year').startOf('year'),
                dayjs().subtract(1, 'year').endOf('year'),
              ],
            },
          ]}
          onChange={(dates) => {
            if (dates?.[0] && dates[1]) {
              const p = {
                du: dates[0].format('YYYY-MM-DD'),
                au: dates[1].format('YYYY-MM-DD'),
              };
              setPeriode(p);
              setEtats({});
              void lire(p);
            }
          }}
        />
        <Flex gap={8} wrap>
          <Button
            disabled={!envoyables.length || envoi}
            onClick={() =>
              setChoix(
                choisis.length === envoyables.length
                  ? []
                  : envoyables.map((r) => r.PK_UUID),
              )
            }
          >
            {choisis.length === envoyables.length && envoyables.length
              ? 'Tout décocher'
              : 'Tout cocher'}
          </Button>
          {envoi ? (
            <Button
              danger
              onClick={() => {
                arret.current = true;
              }}
            >
              Arrêter après ce message
            </Button>
          ) : (
            <Button
              type="primary"
              icon={ICONES.envoyer}
              disabled={!choisis.length || !reglee}
              onClick={confirmer}
            >
              {choisis.length > 1
                ? `Envoyer ${choisis.length} reçus`
                : choisis.length
                  ? 'Envoyer le reçu'
                  : 'Envoyer'}
            </Button>
          )}
        </Flex>
      </Flex>
      {donnees && (
        <div style={{ marginTop: 12 }}>
          <CaseCopieAssociation
            email={donnees.EmailAssociation}
            checked={copie}
            onChange={setCopie}
          />
        </div>
      )}
      {donnees && !reglee && (
        <Alert
          type="warning"
          showIcon
          title="La messagerie n'est pas réglée : rien ne peut partir. Remplissez d'abord Paramètres, Messagerie."
          style={{ marginTop: 16 }}
        />
      )}
      {avancement && (
        <Alert
          type="info"
          showIcon
          role="status"
          title={`Envoi en cours : ${avancement.Faits} sur ${avancement.Total}`}
          description={
            avancement.PauseJusqua
              ? `Pause de ${PAUSE_LOT / 1000} s tous les ${LOT} messages, pour le serveur de messagerie : reprise dans ${Math.min(PAUSE_LOT / 1000, Math.max(0, Math.ceil((avancement.PauseJusqua - maintenant) / 1000)))} s. Ne fermez pas cette page.`
              : `Un message toutes les ${PAUSE / 1000} s, pause de ${PAUSE_LOT / 1000} s tous les ${LOT}. Ne fermez pas cette page : l'envoi s'arrêterait.`
          }
          style={{ marginTop: 16 }}
        />
      )}
      {erreurs.length > 0 && !envoi && (
        <Alert
          type="error"
          showIcon
          title="Envoi arrêté"
          description={`${erreurs.map(([, e]) => e.message).join(' ')} Les reçus non partis restent cochés : corrigez, ou décochez celui qui bloque, puis relancez.`}
          style={{ marginTop: 16 }}
        />
      )}
      {erreur ? (
        <Alert type="error" showIcon title={erreur} style={{ marginTop: 16 }} />
      ) : (
        <Table<RecuAEnvoyer>
          rowKey="PK_UUID"
          size="small"
          loading={chargement}
          dataSource={recus}
          style={{ marginTop: 16 }}
          pagination={{
            defaultPageSize: 20,
            showTotal: (nb) => `${nb} reçu${nb > 1 ? 's' : ''}`,
          }}
          rowSelection={{
            selectedRowKeys: choix,
            onChange: (cles) => setChoix(cles.map(String)),
            getCheckboxProps: (r) => ({
              disabled: !r.Email || envoi,
              'aria-label': `Choisir le reçu ${r.Numero}`,
            }),
          }}
          locale={{
            emptyText: 'Aucun reçu en vigueur délivré pendant cette période',
          }}
          columns={[
            {
              title: 'Reçu',
              width: 130,
              render: (_, r) => (
                <>
                  <div>{r.Numero}</div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {dateFr(r.DateEmission)}
                  </Typography.Text>
                </>
              ),
            },
            {
              title: 'Donateur',
              render: (_, r) => (
                <>
                  {r.Donateur}
                  {r.Entreprise && (
                    <Tag style={{ marginInlineStart: 8 }}>Entreprise</Tag>
                  )}
                </>
              ),
            },
            {
              title: 'Montant',
              align: 'right',
              width: 110,
              render: (_, r) => formaterEuros(r.Montant),
            },
            {
              title: 'Adresse e-mail',
              render: (_, r) =>
                r.Email || (
                  <Typography.Text type="secondary">
                    Aucune : à remettre en main propre ou par courrier
                  </Typography.Text>
                ),
            },
            {
              title: 'Envoi',
              width: 170,
              render: (_, r) => {
                const etat = etats[r.PK_UUID];

                if (etat?.genre === 'encours') {
                  return <Tag color="processing">En cours…</Tag>;
                }

                if (etat?.genre === 'envoye') {
                  return <Tag color="success">Envoyé à l'instant</Tag>;
                }

                if (etat?.genre === 'erreur') {
                  return <Tag color="error">Non parti</Tag>;
                }

                return r.DernierEnvoi ? (
                  <Tag color="success">Envoyé le {dateFr(r.DernierEnvoi)}</Tag>
                ) : (
                  <Typography.Text type="secondary">Jamais</Typography.Text>
                );
              },
            },
          ]}
        />
      )}
    </Modal>
  );
}
