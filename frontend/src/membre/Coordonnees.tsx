import {
  Alert,
  App,
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import type { Adresse, Contact, FicheMembre } from '../types';
import { Carte } from './Carte';
import { ChampsAdresse } from './ChampsAdresse';
import { FenetreSaisie } from './FenetreSaisie';

/** Fiche en cours de saisie : sans PK_UUID, c'est un ajout. */
type Edition<T> = Partial<T> | undefined;

export function Coordonnees({
  membre,
  surChangement,
}: {
  membre: FicheMembre;
  surChangement: () => Promise<void>;
}) {
  const { message } = App.useApp();
  const [adresse, setAdresse] = useState<Edition<Adresse>>();
  const [carte, setCarte] = useState<Adresse>();
  const [contact, setContact] = useState<Edition<Contact>>();
  const [natures, setNatures] = useState<string[]>([]);
  const base = `/membres/${membre.PK_UUID}`;

  useEffect(() => {
    appeler<string[]>('GET', '/membres/natures-contact')
      .then(setNatures)
      .catch((e: unknown) => message.error(messageErreur(e)));
  }, [message]);

  const enregistrer = async (
    type: string,
    id: string | undefined,
    saisie: object,
  ) => {
    await (id
      ? appeler('PUT', `${base}/${type}/${id}`, saisie)
      : appeler('POST', `${base}/${type}`, saisie));
    await surChangement();
  };
  const supprimer = async (type: string, id: string) => {
    try {
      await appeler('DELETE', `${base}/${type}/${id}`);
      await surChangement();
    } catch (e) {
      message.error(messageErreur(e));
    }
  };
  const actions = (modifier: () => void, effacer: () => Promise<void>) => (
    <Flex gap={8} justify="end">
      <Button
        icon={ICONES.modifier}
        type="link"
        size="small"
        onClick={modifier}
      >
        Modifier
      </Button>
      <Popconfirm
        title="Supprimer cette ligne ?"
        okText="Supprimer"
        onConfirm={effacer}
      >
        <Button icon={ICONES.supprimer} type="link" size="small" danger>
          Supprimer
        </Button>
      </Popconfirm>
    </Flex>
  );
  const payeur =
    membre.FactureA && membre.FactureA.PK_UUID !== membre.PK_UUID
      ? membre.FactureA
      : undefined;

  return (
    <>
      <Entete
        titre="Contacts"
        action="Ajouter un contact"
        surAjout={() => setContact({})}
      />
      <Table<Contact>
        rowKey="PK_UUID"
        size="small"
        pagination={false}
        scroll={{ x: 520 }}
        dataSource={membre.Contacts}
        locale={{ emptyText: 'Aucun contact' }}
        columns={[
          { title: 'Nature', dataIndex: 'Nature', width: 120 },
          {
            title: 'Coordonnée',
            render: (_, c) => (
              <>
                {c.Coordonnee}{' '}
                {c.Principal && <Tag color="blue">Principal</Tag>}
              </>
            ),
          },
          {
            title: 'Actions',
            align: 'right',
            width: 190,
            render: (_, c) =>
              actions(
                () => setContact(c),
                () => supprimer('contacts', c.PK_UUID),
              ),
          },
        ]}
      />
      <Entete
        titre="Adresses"
        action="Ajouter une adresse"
        surAjout={() => setAdresse({})}
      />
      {payeur && (
        <Alert
          type="info"
          showIcon
          title={`Adresses de ${payeur.NomComplet} (« Facturation à ») : une modification vaut pour toutes les personnes qui lui sont rattachées.`}
          style={{ marginBottom: 12 }}
        />
      )}
      <Table<Adresse>
        rowKey="PK_UUID"
        size="small"
        pagination={false}
        scroll={{ x: 520 }}
        dataSource={membre.Adresses}
        locale={{ emptyText: 'Aucune adresse' }}
        columns={[
          {
            title: 'Adresse',
            render: (_, a) => (
              <>
                {[a.Adresse1, a.Adresse2, `${a.CP} ${a.Ville}`.trim(), a.Pays]
                  .filter(Boolean)
                  .map((ligne, i) => (
                    <div key={i}>{ligne}</div>
                  ))}
                {a.DefautCourrier && <Tag color="blue">Courrier</Tag>}
                {a.DefautFacturation && <Tag color="purple">Facturation</Tag>}
                <Button
                  icon={ICONES.carte}
                  type="link"
                  size="small"
                  onClick={() => setCarte(a)}
                >
                  Voir sur la carte
                </Button>
              </>
            ),
          },
          {
            title: 'Actions',
            align: 'right',
            width: 190,
            render: (_, a) =>
              actions(
                () => setAdresse(a),
                () => supprimer('adresses', a.PK_UUID),
              ),
          },
        ]}
      />
      {carte && (
        <Modal
          open
          title="Localisation"
          footer={null}
          width={640}
          onCancel={() => setCarte(undefined)}
        >
          <Carte adresse={carte} />
        </Modal>
      )}
      {contact && (
        <FenetreSaisie<Omit<Contact, 'PK_UUID'>>
          titre={contact.PK_UUID ? 'Modifier le contact' : 'Nouveau contact'}
          valeurs={{ Principal: false, ...contact }}
          enregistrer={(saisie) =>
            enregistrer('contacts', contact.PK_UUID, saisie)
          }
          surFermeture={() => setContact(undefined)}
        >
          <Form.Item
            name="Nature"
            label="Nature"
            rules={[
              { required: true, message: 'Choisissez la nature du contact' },
            ]}
          >
            <Select
              options={natures.map((value) => ({ value, label: value }))}
            />
          </Form.Item>
          <Form.Item
            name="Coordonnee"
            label="Coordonnée"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'La coordonnée est obligatoire',
              },
            ]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="Principal"
            valuePropName="checked"
            extra={
              contact.Principal
                ? 'Pour changer, cochez cette case sur un autre contact du même type.'
                : 'Un seul téléphone et un seul e-mail principaux ; le premier saisi l’est d’office.'
            }
          >
            <Checkbox disabled={contact.Principal || undefined}>
              Contact principal
            </Checkbox>
          </Form.Item>
        </FenetreSaisie>
      )}
      {adresse && (
        <FenetreSaisie<Omit<Adresse, 'PK_UUID'>>
          titre={adresse.PK_UUID ? "Modifier l'adresse" : 'Nouvelle adresse'}
          valeurs={{
            Adresse1: '',
            Adresse2: '',
            CP: '',
            Ville: '',
            Pays: 'France',
            // La première adresse sert à tout
            DefautCourrier: membre.Adresses.length === 0,
            DefautFacturation: membre.Adresses.length === 0,
            ...adresse,
          }}
          enregistrer={(saisie) =>
            enregistrer('adresses', adresse.PK_UUID, saisie)
          }
          surFermeture={() => setAdresse(undefined)}
        >
          <ChampsAdresse adresse={adresse} />
        </FenetreSaisie>
      )}
    </>
  );
}

function Entete({
  titre,
  action,
  surAjout,
}: {
  titre: string;
  action: string;
  surAjout: () => void;
}) {
  return (
    <Flex
      align="center"
      justify="space-between"
      style={{ marginBlock: '16px 8px' }}
    >
      <Typography.Title level={2} style={{ fontSize: 16, margin: 0 }}>
        {titre}
      </Typography.Title>
      <Button icon={ICONES.ajouter} onClick={surAjout}>
        {action}
      </Button>
    </Flex>
  );
}
