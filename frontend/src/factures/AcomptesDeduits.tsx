import { Alert, App, Button, Flex, Modal, Table, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { formaterEuros } from '../montants';
import type { AcompteDeduit, FicheFacture } from '../types';
import {
  STATUT_ANNULEE,
  STATUT_EMISE,
  TYPE_ACOMPTE,
  TYPE_AVOIR,
} from './statuts';

/**
 * Factures d'acompte déduites dans une facture finale (cadre S4) : leur TTC s'ajoute au « déjà payé ».
 * Brouillon : choix parmi les factures d'acompte émises du client. Facture d'acompte : facture qui la déduit.
 */
export function AcomptesDeduits({
  facture,
  surChangement,
  surOuverture,
}: {
  facture: FicheFacture;
  surChangement: (aJour: FicheFacture) => void;
  /** Ouvre une autre facture dans la même fenêtre. */
  surOuverture: (id: string) => void;
}) {
  const { message } = App.useApp();
  const brouillon = facture.Statut < STATUT_EMISE;
  const [possibles, setPossibles] = useState<AcompteDeduit[]>();
  const [choix, setChoix] = useState<string[]>();
  const [envoi, setEnvoi] = useState(false);

  // Brouillon : la section n'apparaît que s'il y a des factures d'acompte à déduire
  useEffect(() => {
    if (!brouillon || facture.Type !== 380) return;
    const annulation = new AbortController();
    appeler<AcompteDeduit[]>(
      'GET',
      `/factures/${facture.PK_UUID}/acomptes-deductibles`,
      undefined,
      annulation.signal,
    )
      .then(setPossibles)
      .catch(() => setPossibles([]));
    return () => annulation.abort();
  }, [brouillon, facture.PK_UUID, facture.Type, facture.AcomptesDeduits]);

  if (facture.Type === TYPE_ACOMPTE) {
    const finale = facture.DeduiteDans;
    if (!finale || finale.Statut >= STATUT_ANNULEE) return null;
    return (
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
        title={
          finale.Statut >= STATUT_EMISE ? (
            <>
              Facture d'acompte déduite dans la facture{' '}
              <Button
                type="link"
                size="small"
                style={{ padding: 0, height: 'auto' }}
                onClick={() => surOuverture(finale.PK_UUID)}
              >
                {finale.IDFacture}
              </Button>
              .
            </>
          ) : (
            <>
              Facture d'acompte choisie dans un{' '}
              <Button
                type="link"
                size="small"
                style={{ padding: 0, height: 'auto' }}
                onClick={() => surOuverture(finale.PK_UUID)}
              >
                brouillon de facture
              </Button>
              .
            </>
          )
        }
      />
    );
  }

  if (facture.Type === TYPE_AVOIR) return null;
  const deduites = facture.AcomptesDeduits;
  if (!deduites.length && !(brouillon && possibles?.length)) return null;

  const enregistrer = async () => {
    setEnvoi(true);

    try {
      const aJour = await appeler<FicheFacture>(
        'PUT',
        `/factures/${facture.PK_UUID}/acomptes-deduits`,
        { Factures: choix },
      );
      setChoix(undefined);
      surChangement(aJour);
      message.success("Factures d'acompte déduites enregistrées");
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  const colonnes = [
    {
      title: 'Facture',
      dataIndex: 'IDFacture',
      render: (numero: string, a: AcompteDeduit) => (
        <Button
          type="link"
          size="small"
          style={{ padding: 0, height: 'auto' }}
          onClick={() => surOuverture(a.PK_UUID)}
        >
          {numero}
        </Button>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'DateEmission',
      render: (d: string | null) => (d ? dateFr(d) : ''),
    },
    {
      title: 'TTC',
      dataIndex: 'TTC',
      align: 'right' as const,
      render: formaterEuros,
    },
    {
      title: 'Paiement',
      dataIndex: 'Reste',
      render: (reste: number) =>
        reste > 0 ? (
          <Tag color="orange">reste {formaterEuros(reste)} à payer</Tag>
        ) : (
          <Tag color="green">payée</Tag>
        ),
    },
  ];

  return (
    <section
      aria-label="Factures d'acompte déduites"
      style={{ marginBottom: 32 }}
    >
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
          Factures d'acompte déduites
        </Typography.Title>
        {brouillon && (
          <Button onClick={() => setChoix(deduites.map((a) => a.PK_UUID))}>
            Choisir les factures d'acompte
          </Button>
        )}
      </Flex>
      {deduites.length > 0 ? (
        <>
          <Table
            size="small"
            rowKey="PK_UUID"
            pagination={false}
            style={{ marginTop: 12 }}
            dataSource={deduites}
            columns={colonnes}
          />
          <Flex justify="space-between" gap={16} style={{ marginTop: 12 }}>
            <Typography.Text strong>Total déduit</Typography.Text>
            <Typography.Text strong>
              {formaterEuros(facture.Deduit)}
            </Typography.Text>
          </Flex>
          {deduites.some((a) => a.Reste > 0) && (
            <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
              Une facture d'acompte non payée reste due sur elle-même : la
              déduire ne l'efface pas.
            </Typography.Paragraph>
          )}
        </>
      ) : (
        <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
          Ce client a des factures d'acompte émises : choisissez celles que
          cette facture finale déduit. Leur montant TTC s'ajoute au « déjà payé
          ».
        </Typography.Paragraph>
      )}
      {choix && (
        <Modal
          open
          width={720}
          title="Factures d'acompte à déduire"
          okText="Enregistrer"
          cancelText="Annuler"
          confirmLoading={envoi}
          onOk={enregistrer}
          onCancel={() => setChoix(undefined)}
        >
          <Typography.Paragraph type="secondary">
            Factures d'acompte émises de ce client, non annulées et pas déjà
            déduites ailleurs. La facture finale reprend toutes les lignes et
            toute la TVA ; les factures d'acompte cochées sont déduites du net à
            payer.
          </Typography.Paragraph>
          <Table
            size="small"
            rowKey="PK_UUID"
            pagination={false}
            dataSource={possibles ?? []}
            columns={colonnes}
            rowSelection={{
              selectedRowKeys: choix,
              onChange: (cles) => setChoix(cles as string[]),
            }}
          />
        </Modal>
      )}
    </section>
  );
}
