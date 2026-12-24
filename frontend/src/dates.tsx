import { DatePicker, Form } from 'antd';
import type { DatePickerProps, FormItemProps } from 'antd';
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
      <SelecteurDate desactive={desactive} futurPermis={futurPermis} />
    </Form.Item>
  );
}

/**
 * Sélecteur relié au formulaire. Une date effacée au clavier compte comme effacée : sinon le champ
 * paraît vide mais le formulaire garde (et enregistre) l'ancienne date.
 */
function SelecteurDate({
  desactive,
  futurPermis,
  value,
  onChange,
  ...relie
}: Omit<DatePickerProps, 'value' | 'onChange'> & {
  desactive: boolean;
  futurPermis: boolean;
  value?: Dayjs | null;
  onChange?: (valeur: Dayjs | null) => void;
}) {
  const effacerSiVide = (zone: EventTarget) => {
    if (value && !(zone as HTMLInputElement).value?.trim()) onChange?.(null);
  };

  return (
    <DatePicker
      // id (relie le libellé), état de validation… transmis par Form.Item
      {...relie}
      value={value}
      onChange={(date) => onChange?.(date as Dayjs | null)}
      disabled={desactive}
      onBlur={(evenement) => effacerSiVide(evenement.target)}
      // Entrée valide la date, sans envoyer tout le formulaire
      onKeyDown={(evenement) => {
        if (evenement.key === 'Enter') {
          evenement.preventDefault();
          effacerSiVide(evenement.target);
        }
      }}
      // Saisie possible avec ou sans les barres
      format={['DD/MM/YYYY', 'DDMMYYYY', 'D/M/YYYY']}
      placeholder="JJ/MM/AAAA"
      style={{ width: '100%' }}
      maxDate={futurPermis ? undefined : dayjs()}
    />
  );
}
