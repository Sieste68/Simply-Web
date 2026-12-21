import { Alert, Modal, Table } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { formaterEuros } from '../montants';
import type { CorrectionCaisse } from '../types';

const decrire = (v: CorrectionCaisse['Avant']) =>
  [
    v.Recette ? 'Recette' : 'Dépense',
    dateFr(v.DateEmission),
    v.Description,
    `${formaterEuros(v.MontantTTC)} dont TVA ${formaterEuros(v.MontantTVA)}`,
    [v.TypePaiement, v.NumeroCheque].filter(Boolean).join(' '),
    v.CodeImputation && `imputation ${v.CodeImputation}`,
    v.PieceNumero && `pièce ${v.PieceNumero}`,
    v.CotisationSociale && 'soumis à cotisation',
  ]
    .filter(Boolean)
    .join(', ');

/** Ce qui a été modifié ou retiré en caisse, par qui et quand. */
export function Corrections({ surFermeture }: { surFermeture: () => void }) {
  const [corrections, setCorrections] = useState<CorrectionCaisse[]>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    const annulation = new AbortController();
    appeler<CorrectionCaisse[]>(
      'GET',
      '/caisse/corrections',
      undefined,
      annulation.signal,
    )
      .then(setCorrections)
      .catch((e: unknown) => {
        if (!annulation.signal.aborted) setErreur(messageErreur(e));
      });
    return () => annulation.abort();
  }, []);

  return (
    <Modal
      open
      width={900}
      title="Corrections de la caisse"
      footer={null}
      onCancel={surFermeture}
    >
      {erreur ? (
        <Alert type="error" showIcon title={erreur} />
      ) : (
        <Table<CorrectionCaisse>
          rowKey="PK_UUID"
          size="small"
          loading={!corrections}
          dataSource={corrections}
          scroll={{ x: 700 }}
          pagination={{ defaultPageSize: 10, hideOnSinglePage: true }}
          locale={{ emptyText: 'Aucun mouvement modifié ni retiré' }}
          columns={[
            { title: 'Date', width: 105, render: (_, c) => dateFr(c.Date) },
            { title: 'Par', width: 60, dataIndex: 'Par' },
            { title: 'Avant', render: (_, c) => decrire(c.Avant) },
            {
              title: 'Après',
              render: (_, c) =>
                c.Apres ? decrire(c.Apres) : `Retiré : ${c.Motif}`,
            },
          ]}
        />
      )}
    </Modal>
  );
}
