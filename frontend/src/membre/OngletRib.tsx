import {
  Alert,
  App,
  Button,
  Descriptions,
  Flex,
  Form,
  Input,
  Popconfirm,
  Typography,
} from 'antd';
import { useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import type { FicheMembre, Rib } from '../types';
import { FenetreSaisie } from './FenetreSaisie';

const MASQUE = '••••••••••';

/** RIB masqué par défaut, lu sur le serveur seulement à la demande (cadenas de 4D). */
export function OngletRib({
  membre,
  surChangement,
}: {
  membre: FicheMembre;
  surChangement: () => Promise<void>;
}) {
  const { message } = App.useApp();
  const [rib, setRib] = useState<Rib>();
  const [saisie, setSaisie] = useState(false);
  const chemin = `/membres/${membre.PK_UUID}/rib`;

  const afficher = async () => {
    try {
      setRib(await appeler<Rib>('GET', chemin));
    } catch (e) {
      message.error(messageErreur(e));
    }
  };
  const supprimer = async () => {
    try {
      await appeler('DELETE', chemin);
      setRib(undefined);
      await surChangement();
    } catch (e) {
      message.error(messageErreur(e));
    }
  };

  return (
    <>
      {membre.RibEnregistre ? (
        <>
          <Descriptions
            bordered
            column={1}
            size="small"
            items={[
              {
                key: 'banque',
                label: 'Banque',
                children: rib ? rib.Banque : MASQUE,
              },
              {
                key: 'iban',
                label: 'IBAN',
                children: rib
                  ? rib.IBAN.replace(/(.{4})(?=.)/g, '$1 ')
                  : MASQUE,
              },
              { key: 'bic', label: 'BIC', children: rib ? rib.BIC : MASQUE },
            ]}
          />
          <Flex gap={8} wrap style={{ marginTop: 16 }}>
            <Button
              icon={rib ? ICONES.masquer : ICONES.afficher}
              onClick={rib ? () => setRib(undefined) : afficher}
            >
              {rib ? 'Masquer' : 'Afficher le RIB'}
            </Button>
            <Button icon={ICONES.remplacer} onClick={() => setSaisie(true)}>
              Remplacer
            </Button>
            <Popconfirm
              title="Supprimer le RIB ?"
              okText="Supprimer"
              onConfirm={supprimer}
            >
              <Button icon={ICONES.supprimer} danger>
                Supprimer le RIB
              </Button>
            </Popconfirm>
          </Flex>
        </>
      ) : (
        <Flex vertical align="start" gap={16}>
          <Typography.Text>Aucun RIB enregistré.</Typography.Text>
          <Button icon={ICONES.ajouter} onClick={() => setSaisie(true)}>
            Saisir un RIB
          </Button>
        </Flex>
      )}
      {saisie && (
        <FenetreSaisie<Rib>
          titre={membre.RibEnregistre ? 'Remplacer le RIB' : 'Nouveau RIB'}
          valeurs={{ Banque: '', IBAN: '', BIC: '' }}
          enregistrer={async (nouveau) => {
            await appeler('PUT', chemin, nouveau);
            setRib(undefined);
            await surChangement();
          }}
          surFermeture={() => setSaisie(false)}
        >
          {membre.RibEnregistre && (
            <Alert
              type="warning"
              showIcon
              title="Le RIB déjà enregistré sera remplacé."
              style={{ marginBottom: 16 }}
            />
          )}
          <Form.Item name="Banque" label="Banque">
            <Input maxLength={255} autoComplete="off" />
          </Form.Item>
          <Form.Item
            name="IBAN"
            label="IBAN"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "L'IBAN est obligatoire",
              },
            ]}
          >
            <Input maxLength={50} autoComplete="off" />
          </Form.Item>
          <Form.Item name="BIC" label="BIC">
            <Input maxLength={20} autoComplete="off" />
          </Form.Item>
        </FenetreSaisie>
      )}
    </>
  );
}
