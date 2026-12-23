import {
  Alert,
  App,
  Badge,
  Button,
  Card,
  Checkbox,
  Drawer,
  Empty,
  Flex,
  Input,
  Popconfirm,
  Switch,
  Tag,
  Typography,
} from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';

export interface PostItNote {
  PK_UUID: string;
  Auteur: string;
  Date: string | null;
  Quand: string;
  Texte: string;
  Caduc: boolean;
  Masquee: boolean;
  ModifieeLe: string | null;
  Modifiable: boolean;
  Supprimable: boolean;
}

const TEXTE_MAX = 5000;
/** Nouvelles notes cherchées toutes les minutes. */
const INTERVALLE = 60_000;
/** Marque de session : ouverture automatique une seule fois par connexion. */
const OUVERT_AU_DEMARRAGE = 'simplyasso-post-it-ouvert';

/**
 * Post-it partagés (« News » de 4D) : bouton de la barre du haut avec le nombre de notes,
 * panneau « Les dernières infos » à droite.
 */
export function PostIt({ auDemarrage }: { auDemarrage: boolean }) {
  const { notification } = App.useApp();
  const [actives, setActives] = useState<PostItNote[]>([]);
  const [ouvert, setOuvert] = useState(false);
  const connues = useRef<Set<string> | null>(null);

  const relire = useCallback(async () => {
    const notes = await appeler<PostItNote[]>('GET', '/post-it');
    setActives(notes);
    return notes;
  }, []);

  // Première lecture, ouverture au démarrage, puis recherche des nouvelles notes
  useEffect(() => {
    let actif = true;

    const chercher = async () => {
      try {
        const notes = await relire();
        if (!actif) return;

        if (connues.current === null) {
          if (
            auDemarrage &&
            notes.length > 0 &&
            !sessionStorage.getItem(OUVERT_AU_DEMARRAGE)
          ) {
            sessionStorage.setItem(OUVERT_AU_DEMARRAGE, '1');
            setOuvert(true);
          }
        } else {
          // Notes des autres apparues depuis la dernière lecture
          for (const n of notes) {
            if (!connues.current.has(n.PK_UUID) && !n.Modifiable) {
              notification.info({
                key: `post-it-${n.PK_UUID}`,
                title: `Nouveau post-it de ${n.Auteur}`,
                description: (
                  <Typography.Paragraph
                    ellipsis={{ rows: 3 }}
                    style={{ margin: 0, whiteSpace: 'pre-wrap' }}
                  >
                    {n.Texte}
                  </Typography.Paragraph>
                ),
                placement: 'bottomRight',
              });
            }
          }
        }

        connues.current = new Set(notes.map((n) => n.PK_UUID));
      } catch {
        // Serveur injoignable un moment : nouvel essai à la minute suivante
      }
    };

    void chercher();
    const minuterie = window.setInterval(() => void chercher(), INTERVALLE);
    return () => {
      actif = false;
      window.clearInterval(minuterie);
    };
  }, [auDemarrage, notification, relire]);

  return (
    <>
      <Badge count={actives.length} size="small" offset={[-4, 4]}>
        <Button
          type="text"
          icon={ICONES.postIt}
          aria-label={`Post-it (${actives.length})`}
          title="Les dernières infos (post-it)"
          onClick={() => setOuvert(true)}
        />
      </Badge>
      {ouvert && (
        <Panneau
          surFermeture={() => setOuvert(false)}
          surChangement={async () => {
            const notes = await relire().catch(() => null);
            if (notes) connues.current = new Set(notes.map((n) => n.PK_UUID));
          }}
        />
      )}
    </>
  );
}

function Panneau({
  surFermeture,
  surChangement,
}: {
  surFermeture: () => void;
  surChangement: () => Promise<void>;
}) {
  const [tous, setTous] = useState(false);
  const [notes, setNotes] = useState<PostItNote[]>();
  const [erreur, setErreur] = useState<string>();

  const lire = useCallback(async () => {
    try {
      setNotes(
        await appeler<PostItNote[]>(
          'GET',
          tous ? '/post-it?tous=oui' : '/post-it',
        ),
      );
      setErreur(undefined);
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, [tous]);

  useEffect(() => {
    void lire();
    // Panneau ouvert : relu toutes les minutes, comme le compteur
    const minuterie = window.setInterval(() => void lire(), INTERVALLE);
    return () => window.clearInterval(minuterie);
  }, [lire]);

  const apresChangement = async () => {
    await Promise.all([lire(), surChangement()]);
  };

  return (
    <Drawer
      open
      title="Les dernières infos"
      onClose={surFermeture}
      size={420}
      extra={
        <Flex align="center" gap={8}>
          <Switch
            size="small"
            checked={tous}
            onChange={setTous}
            aria-label="Tout voir"
          />
          <Typography.Text>Tout voir</Typography.Text>
        </Flex>
      }
    >
      <Flex vertical gap={16}>
        <NouvelleNote surAjout={apresChangement} />
        {erreur && <Alert type="error" showIcon title={erreur} />}
        {notes?.length === 0 && (
          <Empty description={tous ? 'Aucune note' : 'Aucune note en cours'} />
        )}
        {notes?.map((n) => (
          <Note key={n.PK_UUID} note={n} surChangement={apresChangement} />
        ))}
        {!tous && (notes?.length ?? 0) > 0 && (
          <Typography.Text type="secondary">
            Les notes caduques et les plus anciennes (délai réglé dans
            Paramètres, Options) sont dans « Tout voir ».
          </Typography.Text>
        )}
      </Flex>
    </Drawer>
  );
}

function NouvelleNote({ surAjout }: { surAjout: () => Promise<void> }) {
  const [texte, setTexte] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string>();

  const ajouter = async () => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      await appeler('POST', '/post-it', { Texte: texte });
      setTexte('');
      await surAjout();
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Flex vertical gap={8}>
      <Input.TextArea
        aria-label="Nouvelle note"
        placeholder="Nouvelle note pour toute l’équipe…"
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        autoSize={{ minRows: 2, maxRows: 8 }}
        maxLength={TEXTE_MAX}
      />
      {erreur && <Alert type="error" showIcon title={erreur} />}
      <div>
        <Button
          type="primary"
          icon={ICONES.ajouter}
          disabled={!texte.trim()}
          loading={envoi}
          onClick={() => void ajouter()}
        >
          Ajouter
        </Button>
      </div>
    </Flex>
  );
}

function Note({
  note,
  surChangement,
}: {
  note: PostItNote;
  surChangement: () => Promise<void>;
}) {
  const { message } = App.useApp();
  const [correction, setCorrection] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  const agir = async (action: () => Promise<unknown>) => {
    setEnvoi(true);

    try {
      await action();
      setCorrection(undefined);
      await surChangement();
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  const grisee = note.Caduc || note.Masquee;

  return (
    <Card
      size="small"
      style={{
        background: grisee ? '#fafafa' : '#fffbe6',
        borderColor: grisee ? undefined : '#ffe58f',
      }}
      title={
        <Typography.Text strong style={{ whiteSpace: 'normal' }}>
          {note.Auteur ? `${note.Auteur}, le ` : 'Le '}
          {note.Quand}
        </Typography.Text>
      }
      extra={
        <Flex gap={4}>
          {note.Caduc && <Tag>Caduque</Tag>}
          {!note.Caduc && note.Masquee && <Tag>Ancienne</Tag>}
        </Flex>
      }
    >
      {correction === undefined ? (
        <Typography.Paragraph
          style={{ whiteSpace: 'pre-wrap', marginBottom: 8 }}
          type={grisee ? 'secondary' : undefined}
        >
          {note.Texte}
        </Typography.Paragraph>
      ) : (
        <Flex vertical gap={8} style={{ marginBottom: 8 }}>
          <Input.TextArea
            aria-label="Correction de la note"
            value={correction}
            onChange={(e) => setCorrection(e.target.value)}
            autoSize={{ minRows: 2, maxRows: 8 }}
            maxLength={TEXTE_MAX}
          />
          <Flex gap={8}>
            <Button
              type="primary"
              size="small"
              icon={ICONES.enregistrer}
              disabled={!correction.trim()}
              loading={envoi}
              onClick={() =>
                void agir(() =>
                  appeler('PUT', `/post-it/${note.PK_UUID}`, {
                    Texte: correction,
                  }),
                )
              }
            >
              Enregistrer
            </Button>
            <Button size="small" onClick={() => setCorrection(undefined)}>
              Annuler
            </Button>
          </Flex>
        </Flex>
      )}
      {note.ModifieeLe && (
        <Typography.Text
          type="secondary"
          style={{ display: 'block', fontSize: 12, marginBottom: 8 }}
        >
          Corrigée le{' '}
          {new Date(note.ModifieeLe).toLocaleString('fr-FR', {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </Typography.Text>
      )}
      <Flex gap={8} wrap align="center">
        <Checkbox
          checked={note.Caduc}
          disabled={envoi}
          onChange={(e) =>
            void agir(() =>
              appeler('PUT', `/post-it/${note.PK_UUID}/caduc`, {
                Caduc: e.target.checked,
              }),
            )
          }
        >
          Caduque
        </Checkbox>
        {note.Modifiable && correction === undefined && (
          <Button
            size="small"
            type="text"
            icon={ICONES.modifier}
            onClick={() => setCorrection(note.Texte)}
          >
            Corriger
          </Button>
        )}
        {note.Supprimable && (
          <Popconfirm
            title="Supprimer cette note ?"
            description="Elle disparaît pour tout le monde."
            okText="Supprimer"
            okButtonProps={{ danger: true }}
            cancelText="Annuler"
            onConfirm={() =>
              agir(() => appeler('DELETE', `/post-it/${note.PK_UUID}`))
            }
          >
            <Button size="small" type="text" danger icon={ICONES.supprimer}>
              Supprimer
            </Button>
          </Popconfirm>
        )}
      </Flex>
    </Card>
  );
}
