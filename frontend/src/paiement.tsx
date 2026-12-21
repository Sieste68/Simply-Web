import { AutoComplete, Form, Input, Select } from 'antd';
import { useEffect, useState } from 'react';
import { appeler } from './api';

/** Mêmes natures que le serveur (et que 4D). */
const TYPES_PAIEMENT = [
  'Chèque',
  'Espèce',
  'Virement',
  'CB',
  'Chèque vacance (ANCV)',
  'Participation CE',
  'Prélèvement',
  'Coupon sport',
  'Chèque Sport',
  'Autre',
].map((value) => ({ value, label: value }));

/** Nature du paiement, et numéro s'il s'agit d'un chèque. */
export function ChampsPaiement() {
  return (
    <>
      <Form.Item
        name="TypePaiement"
        label="Nature du paiement"
        rules={[
          { required: true, message: 'Choisissez une nature de paiement' },
        ]}
      >
        <Select options={TYPES_PAIEMENT} />
      </Form.Item>
      <Form.Item noStyle dependencies={['TypePaiement']}>
        {({ getFieldValue }) =>
          getFieldValue('TypePaiement') === 'Chèque' && (
            <Form.Item name="NumeroCheque" label="Numéro du chèque">
              <Input maxLength={50} />
            </Form.Item>
          )
        }
      </Form.Item>
    </>
  );
}

/** Codes d'imputation déjà utilisés, relus quand `version` change. */
export function useImputations(version = 0): string[] {
  const [imputations, setImputations] = useState<string[]>([]);

  useEffect(() => {
    appeler<string[]>('GET', '/factures/imputations')
      .then(setImputations)
      .catch(() => undefined); // Sans propositions, la saisie reste libre
  }, [version]);

  return imputations;
}

/** Code d'imputation : saisie libre, avec les codes déjà utilisés en proposition. */
export function ChampImputation() {
  const imputations = useImputations();

  return (
    <Form.Item name="CodeImputation" label="Code d'imputation">
      <AutoComplete
        maxLength={100}
        options={imputations.map((value) => ({ value }))}
        showSearch={{
          filterOption: (texte, option) =>
            (option?.value ?? '').toLowerCase().includes(texte.toLowerCase()),
        }}
      />
    </Form.Item>
  );
}
