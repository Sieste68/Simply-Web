import { Button, Flex, Typography } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import { appeler } from '../api';
import { ICONES } from '../icones';

interface Anniversaires {
  Fete: string | null;
  Prochain: {
    Date: string;
    DansJours: number;
    Membres: { PK_UUID: string; NomComplet: string; Age: number }[];
  } | null;
}

const jourLong = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

/** Fête du jour et prochain anniversaire des membres actifs (écran principal de 4D) ; un nom ouvre la fiche. */
export function BandeauAnniversaires({
  version,
  surOuverture,
}: {
  /** Relu quand la liste change (date de naissance modifiée). */
  version: number;
  surOuverture: (id: string) => void;
}) {
  const [lu, setLu] = useState<Anniversaires>();

  useEffect(() => {
    appeler<Anniversaires>('GET', '/membres/anniversaires')
      .then(setLu)
      .catch(() => undefined);
  }, [version]);

  if (!lu || (!lu.Fete && !lu.Prochain)) return null;
  const p = lu.Prochain;
  const debut = !p
    ? ''
    : p.DansJours === 0
      ? 'Bon anniversaire à '
      : `Prochain anniversaire ${p.DansJours === 1 ? 'demain' : `dans ${p.DansJours} jours`}, ${jourLong(p.Date)} : `;

  return (
    <Flex
      role="status"
      aria-label="Anniversaires"
      align="center"
      gap={8}
      wrap
      style={{ marginBottom: 12 }}
    >
      <span style={{ fontSize: 18 }}>{ICONES.anniversaire}</span>
      <Typography.Text>
        {lu.Fete && (
          <strong>
            {lu.Fete}
            {p ? ' — ' : ''}
          </strong>
        )}
        {p && (
          <>
            {debut}
            {p.Membres.map((m, i) => (
              <Fragment key={m.PK_UUID}>
                {i > 0 && ', '}
                <Button
                  type="link"
                  style={{ padding: 0, height: 'auto' }}
                  onClick={() => surOuverture(m.PK_UUID)}
                >
                  {m.NomComplet}
                </Button>{' '}
                ({m.Age} ans)
              </Fragment>
            ))}
            {p.DansJours === 0 ? ' !' : '.'}
          </>
        )}
      </Typography.Text>
    </Flex>
  );
}
