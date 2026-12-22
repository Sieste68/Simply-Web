import { Alert, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { periodeMandat } from '../bureau/types';
import { dateFr } from '../dates';

/** Fonction occupée par le membre dans un mandat. */
interface FonctionMembre {
  MandatUUID: string;
  DateDebut: string | null;
  DateFin: string | null;
  DateAG: string | null;
  EnCours: boolean;
  Fonction: string;
}

/** Fonctions occupées dans le bureau ou le comité, du mandat le plus récent au plus ancien (lecture seule). */
export function OngletBureau({ idMembre }: { idMembre: string }) {
  const [fonctions, setFonctions] = useState<FonctionMembre[]>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    const annulation = new AbortController();
    appeler<FonctionMembre[]>(
      'GET',
      `/membres/${idMembre}/bureau`,
      undefined,
      annulation.signal,
    )
      .then(setFonctions)
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, [idMembre]);

  return (
    <>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Table<FonctionMembre>
        rowKey={(f) => `${f.MandatUUID}-${f.Fonction}`}
        size="small"
        loading={!fonctions && !erreur}
        dataSource={fonctions}
        pagination={false}
        scroll={{ x: 'max-content' }}
        locale={{ emptyText: 'Aucune fonction dans le bureau' }}
        columns={[
          {
            title: 'Mandat',
            render: (_, f) => (
              <>
                {periodeMandat(f, dateFr)}{' '}
                {f.EnCours && <Tag color="green">En cours</Tag>}
              </>
            ),
          },
          { title: 'Fonction', dataIndex: 'Fonction' },
          {
            title: 'AG',
            dataIndex: 'DateAG',
            width: 120,
            render: (d: string | null) => dateFr(d),
          },
        ]}
      />
    </>
  );
}
