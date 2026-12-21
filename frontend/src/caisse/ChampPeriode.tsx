import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import { useOptions } from '../options';
import { bornesSaison, saisonCourante } from '../saisons';

/** Jours au format AAAA-MM-JJ, vides si la période est ouverte. */
export interface Periode {
  du: string;
  au: string;
}

export function ChampPeriode({
  surChoix,
}: {
  surChoix: (periode: Periode) => void;
}) {
  const debut = useOptions()?.DebutSaison ?? 1;
  const saison = saisonCourante(debut);

  return (
    <DatePicker.RangePicker
      aria-label="Période"
      allowEmpty={[true, true]}
      format={['DD/MM/YYYY', 'DDMMYYYY', 'D/M/YYYY']}
      placeholder={['Du', 'Au']}
      style={{ width: 260 }}
      presets={[
        {
          label: 'Ce mois',
          value: [dayjs().startOf('month'), dayjs().endOf('month')],
        },
        // Année civile : déjà proposée dessous
        ...(debut === 1
          ? []
          : [
              { label: 'Cette saison', value: bornesSaison(saison, debut) },
              {
                label: 'La saison dernière',
                value: bornesSaison(saison - 1, debut),
              },
            ]),
        {
          label: 'Cette année',
          value: [dayjs().startOf('year'), dayjs().endOf('year')],
        },
        {
          label: "L'année dernière",
          value: [
            dayjs().subtract(1, 'year').startOf('year'),
            dayjs().subtract(1, 'year').endOf('year'),
          ],
        },
      ]}
      onChange={(dates) =>
        surChoix({
          du: dates?.[0]?.format('YYYY-MM-DD') ?? '',
          au: dates?.[1]?.format('YYYY-MM-DD') ?? '',
        })
      }
    />
  );
}
