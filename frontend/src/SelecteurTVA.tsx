import { Select } from 'antd';
import {
  formaterTaux,
  formaterTVA,
  MOTIFS_EXONERATION,
  type ReglagesTVA,
  type TVA,
} from './taux';

const cle = (tva: TVA) => tva.MotifTVA || String(tva.TauxTVA);

/**
 * Choix de la TVA, à placer dans un Form.Item : taux des paramètres et, en régime mixte,
 * motifs d'exonération. Grisé si le régime de l'association impose la TVA.
 */
export function SelecteurTVA({
  id,
  value,
  onChange,
  reglages,
}: {
  id?: string;
  value?: TVA;
  onChange?: (tva: TVA) => void;
  reglages?: ReglagesTVA;
}) {
  const mixte = reglages?.mixte ?? false;
  const choix = [
    ...new Set([
      ...(reglages?.TauxTVA ?? []),
      // Un taux retiré des paramètres reste visible là où il est utilisé
      ...(value && !value.MotifTVA ? [value.TauxTVA] : []),
    ]),
  ]
    // Mixte : 0 % se justifie par un motif ; gardé seulement s'il est à corriger
    .filter((taux) => !mixte || taux > 0 || value?.TauxTVA === taux)
    .filter((taux) => !(mixte && taux === 0 && value?.MotifTVA))
    .sort((a, b) => b - a)
    .map((TauxTVA) => ({
      tva: { TauxTVA, MotifTVA: '' },
      label:
        mixte && TauxTVA === 0
          ? `${formaterTaux(0)} : à préciser`
          : formaterTaux(TauxTVA),
    }));
  const motifs = MOTIFS_EXONERATION.filter(
    (m) => mixte || m.value === value?.MotifTVA,
  ).map((m) => ({
    tva: { TauxTVA: 0, MotifTVA: m.value },
    label: `Exonérée : ${m.label}`,
  }));
  const options = [...choix, ...motifs];

  return (
    <Select<string>
      id={id}
      // undefined laisse agir le formulaire (facture émise)
      disabled={reglages?.imposee ? true : undefined}
      value={value && cle(value)}
      onChange={(choisie) => {
        const option = options.find((o) => cle(o.tva) === choisie);
        if (option) onChange?.(option.tva);
      }}
      options={options.map((o) => ({ value: cle(o.tva), label: o.label }))}
      labelRender={({ label }) =>
        value?.MotifTVA ? formaterTVA(value) : label
      }
      popupMatchSelectWidth={false}
    />
  );
}
