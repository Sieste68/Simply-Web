import { Alert, Spin, Typography } from 'antd';
import { useEffect, useState } from 'react';
import type { Adresse } from '../types';
import { localiser } from './geo';
import type { Position } from './geo';

/** Aperçu OpenStreetMap d'une position connue ; approchée : vue plus large et mention. */
export function CartePosition({ lat, lon, approchee }: Position) {
  const ecart = approchee ? 10 : 1;
  const cadre = [
    lon - 0.004 * ecart,
    lat - 0.002 * ecart,
    lon + 0.004 * ecart,
    lat + 0.002 * ecart,
  ];
  const integration = new URLSearchParams({
    bbox: cadre.join(','),
    layer: 'mapnik',
    marker: `${lat},${lon}`,
  });

  return (
    <>
      {approchee && (
        <Typography.Paragraph type="secondary" style={{ marginBottom: 4 }}>
          Position approchée (
          {approchee === 'ville' ? 'ville' : 'code postal et ville'}) :
          l’adresse exacte n’est pas sur la carte.
        </Typography.Paragraph>
      )}
      <iframe
        title="Carte de l'adresse"
        src={`https://www.openstreetmap.org/export/embed.html?${integration}`}
        style={{ width: '100%', height: 280, border: '1px solid #d9d9d9' }}
      />
      <a
        href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${approchee ? 14 : 18}/${lat}/${lon}`}
        target="_blank"
        rel="noreferrer"
      >
        Agrandir la carte
      </a>
    </>
  );
}

/** Cherche la position de l'adresse, puis l'affiche. */
export function Carte({ adresse }: { adresse: Adresse }) {
  const [position, setPosition] = useState<Position | null>();
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    const annulation = new AbortController();
    localiser(adresse, annulation.signal)
      .then(setPosition)
      .catch(() => {
        if (!annulation.signal.aborted) setEchec(true);
      });
    return () => annulation.abort();
  }, [adresse]);

  if (echec) {
    return (
      <Alert
        type="warning"
        showIcon
        title="Carte indisponible : vérifiez la connexion Internet."
      />
    );
  }

  if (position === undefined) return <Spin />;

  return position ? (
    <CartePosition {...position} />
  ) : (
    <Alert
      type="warning"
      showIcon
      title="Cette adresse n'a pas été trouvée sur la carte."
    />
  );
}
