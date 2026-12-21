import { DatePicker, Form } from 'antd';
import type { FormItemProps } from 'antd';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

/** « 2024-03-01 » devient « 01/03/2024 ». */
export function dateFr(date: string | null): string {
  return date ? date.split('-').reverse().join('/') : '';
}

export function aujourdhui(): string {
  return dayjs().format('YYYY-MM-DD');
}

/** Zone date dont la valeur est un texte AAAA-MM-JJ, ou null si elle est vide. */
export function ChampDate({
  futurPermis = false,
  desactive = false,
  ...item
}: FormItemProps & { futurPermis?: boolean; desactive?: boolean }) {
  return (
    <Form.Item
      {...item}
      getValueProps={(valeur: string | null) => ({
        value: valeur ? dayjs(valeur) : null,
      })}
      normalize={(valeur: Dayjs | null) => valeur?.format('YYYY-MM-DD') ?? null}
    >
      <DatePicker
        disabled={desactive}
        // Entrée valide la date, sans envoyer tout le formulaire
        onKeyDown={(evenement) => {
          if (evenement.key === 'Enter') evenement.preventDefault();
        }}
        // Saisie possible avec ou sans les barres
        format={['DD/MM/YYYY', 'DDMMYYYY', 'D/M/YYYY']}
        placeholder="JJ/MM/AAAA"
        style={{ width: '100%' }}
        maxDate={futurPermis ? undefined : dayjs()}
      />
    </Form.Item>
  );
}
