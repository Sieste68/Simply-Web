import { Alert, Button, Form, Input, Modal, Table, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { cleCode } from '../codes';

interface CodeUtilise {
  Code: string;
  Mouvements: number;
  Reglements: number;
}

interface Renommage {
  PK_UUID: string;
  Date: string | null;
  Par: string;
  Anciens: string[];
  Nouveau: string;
  Mouvements: number;
}

const citer = (codes: string[]) => codes.map((c) => `« ${c} »`).join(', ');

/** Codes d'imputation utilisés, à renommer ou à réunir (DlgImputations dans 4D). */
export function Imputations({
  surFermeture,
  surChangement,
}: {
  surFermeture: () => void;
  surChangement: () => void;
}) {
  const [lues, setLues] = useState<{
    Codes: CodeUtilise[];
    Renommages: Renommage[];
  }>();
  const [erreur, setErreur] = useState<string>();
  const [choisi, setChoisi] = useState<string>();
  const codes = lues?.Codes ?? [];

  const charger = useCallback(async () => {
    setLues(await appeler('GET', '/caisse/imputations'));
  }, []);

  useEffect(() => {
    charger().catch((e: unknown) => setErreur(messageErreur(e)));
  }, [charger]);

  return (
    <Modal
      open
      width={720}
      title="Codes d'imputation"
      footer={null}
      onCancel={surFermeture}
    >
      {erreur && <Alert type="error" showIcon title={erreur} />}
      <Table<CodeUtilise>
        rowKey="Code"
        size="small"
        loading={!lues && !erreur}
        dataSource={codes}
        pagination={{ defaultPageSize: 10, hideOnSinglePage: true }}
        locale={{ emptyText: "Aucun code d'imputation utilisé" }}
        columns={[
          { title: 'Code', dataIndex: 'Code' },
          {
            title: 'Mouvements',
            dataIndex: 'Mouvements',
            align: 'right',
            width: 120,
          },
          {
            title: 'Règlements',
            dataIndex: 'Reglements',
            align: 'right',
            width: 120,
          },
          {
            title: 'Actions',
            align: 'right',
            width: 130,
            render: (_, c) => (
              <Button
                type="link"
                size="small"
                icon={ICONES.modifier}
                aria-label={`Renommer ${c.Code}`}
                onClick={() => setChoisi(c.Code)}
              >
                Renommer
              </Button>
            ),
          },
        ]}
      />
      {!!lues?.Renommages.length && (
        <>
          <Typography.Title level={2} style={{ fontSize: 16, marginTop: 24 }}>
            Renommages déjà faits
          </Typography.Title>
          <Table<Renommage>
            rowKey="PK_UUID"
            size="small"
            dataSource={lues.Renommages}
            pagination={{ defaultPageSize: 5, hideOnSinglePage: true }}
            columns={[
              { title: 'Date', width: 105, render: (_, r) => dateFr(r.Date) },
              { title: 'Par', width: 60, dataIndex: 'Par' },
              { title: 'Avant', render: (_, r) => r.Anciens.join(', ') },
              { title: 'Après', dataIndex: 'Nouveau' },
              {
                title: 'Mouvements',
                dataIndex: 'Mouvements',
                align: 'right',
                width: 110,
              },
            ]}
          />
        </>
      )}
      {choisi !== undefined && (
        <FenetreSaisie<{ Nouveau: string }>
          titre={`Renommer « ${choisi} »`}
          action={{ texte: 'Renommer', icone: ICONES.enregistrer }}
          valeurs={{ Nouveau: choisi }}
          surFermeture={() => setChoisi(undefined)}
          enregistrer={async ({ Nouveau }) => {
            await appeler('POST', '/caisse/imputations/renommage', {
              Ancien: choisi,
              Nouveau,
              Fusion: reunis(codes, choisi, Nouveau).length > 0,
            });
            await charger();
            surChangement();
          }}
        >
          <NouveauCode codes={codes} ancien={choisi} />
        </FenetreSaisie>
      )}
    </Modal>
  );
}

/** Codes déjà utilisés, autres que des variantes de l'ancien, que le nouveau nom absorberait. */
const reunis = (codes: CodeUtilise[], ancien: string, nouveau: string) =>
  cleCode(nouveau) === cleCode(ancien)
    ? []
    : codes.map((c) => c.Code).filter((c) => cleCode(c) === cleCode(nouveau));

function NouveauCode({
  codes,
  ancien,
}: {
  codes: CodeUtilise[];
  ancien: string;
}) {
  const nouveau = (Form.useWatch('Nouveau') as string | undefined) ?? '';
  const fusion = reunis(codes, ancien, nouveau);
  const variantes = codes
    .map((c) => c.Code)
    .filter((c) => c !== ancien && cleCode(c) === cleCode(ancien));

  return (
    <>
      <Form.Item
        name="Nouveau"
        label="Nouveau code"
        rules={[
          {
            required: true,
            whitespace: true,
            message: 'Le nouveau code est obligatoire',
          },
        ]}
      >
        <Input autoFocus maxLength={100} />
      </Form.Item>
      <p>
        Le code change partout, y compris dans les mouvements vérifiés : ce
        n'est qu'un classement.
        {variantes.length > 0 &&
          ` ${citer(variantes)} : même code à la casse ou aux accents près, donc renommé aussi.`}
      </p>
      {fusion.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title={`Déjà utilisé : ${citer(fusion)}. Les codes seront réunis`}
          description="Il ne sera plus possible de les séparer ensuite depuis l'application."
        />
      )}
    </>
  );
}
