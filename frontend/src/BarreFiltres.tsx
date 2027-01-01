import { Segmented, type SegmentedProps } from 'antd';

/**
 * Barre de filtres d'une liste : sur un petit écran, elle défile de côté (au doigt) dans son propre cadre,
 * au lieu de dépasser de la page ou d'être coupée.
 */
export function BarreFiltres<T extends string>(props: SegmentedProps<T>) {
  return (
    <div style={{ maxWidth: '100%', overflowX: 'auto' }}>
      <Segmented<T> {...props} />
    </div>
  );
}
