import { App, Divider, Empty, Table, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';

/** E-mail reçu par la fiche (traces des envois). */
interface EmailMembre {
  PK_UUID: string;
  Date: string | null;
  Heure: number | null;
  Objet: string;
  Texte: string;
  PiecesJointes: number;
  Adresse: string;
  Origine: string;
  Envoye: boolean;
  Echec: boolean;
}

const heure = (secondes: number) =>
  `${Math.floor(secondes / 3600)} h ${String(Math.floor((secondes % 3600) / 60)).padStart(2, '0')}`;

/**
 * E-mails envoyés à la fiche, du plus récent au plus ancien : e-mails aux membres, convocations, factures, devis,
 * reçus fiscaux, interactions (demande du 02/01/2027). Lecture seule ; un clic sur la ligne montre le texte.
 */
export function EmailsMembre({
  idMembre,
  version,
}: {
  idMembre: string;
  /** Changée après un envoi : la liste est relue. */
  version: number;
}) {
  const { message } = App.useApp();
  const [emails, setEmails] = useState<EmailMembre[]>();

  useEffect(() => {
    appeler<EmailMembre[]>('GET', `/membres/${idMembre}/emails`)
      .then(setEmails)
      .catch((e: unknown) => message.error(messageErreur(e)));
  }, [idMembre, version, message]);

  return (
    <>
      <Divider titlePlacement="start">
        {emails?.length
          ? `E-mails envoyés (${emails.length})`
          : 'E-mails envoyés'}
      </Divider>
      {emails?.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Aucun e-mail envoyé"
        />
      ) : (
        <Table<EmailMembre>
          rowKey="PK_UUID"
          size="small"
          loading={!emails}
          dataSource={emails}
          pagination={(emails?.length ?? 0) > 10 ? { pageSize: 10 } : false}
          scroll={{ x: 'max-content' }}
          expandable={{
            expandRowByClick: true,
            rowExpandable: (e) => !!e.Texte,
            expandedRowRender: (e) => (
              <Typography.Paragraph
                style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}
              >
                {e.Texte}
              </Typography.Paragraph>
            ),
          }}
          columns={[
            {
              title: 'Le',
              render: (_, e) =>
                e.Date
                  ? `${dateFr(e.Date)}${e.Heure !== null ? ` à ${heure(e.Heure)}` : ''}`
                  : '',
            },
            { title: 'Origine', dataIndex: 'Origine' },
            {
              title: 'Objet',
              render: (_, e) => (
                <>
                  {e.Objet || '(sans objet)'}
                  {!e.Envoye && <Tag style={{ marginLeft: 8 }}>Non envoyé</Tag>}
                  {e.Echec && (
                    <Tag color="red" style={{ marginLeft: 8 }}>
                      Échec
                    </Tag>
                  )}
                </>
              ),
            },
            { title: 'Adresse', dataIndex: 'Adresse' },
            { title: 'Pièces jointes', dataIndex: 'PiecesJointes' },
          ]}
        />
      )}
    </>
  );
}
