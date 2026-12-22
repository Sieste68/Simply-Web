import { Alert, Spin, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { aujourdhui, ChampDate, dateFr } from '../dates';
import { ICONES } from '../icones';
import { echapper, imprimer } from '../impression';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import type { ListeDirigeants } from './types';
import { periodeMandat } from './types';

/**
 * Liste consolidée des dirigeants d'un mandat (étape 3, décision C) : à joindre à la déclaration
 * de changement, ou à recopier dans le téléservice. Informations exigées selon le régime (décision E).
 */
export function FenetreDirigeants({
  mandat,
  surFermeture,
}: {
  mandat: string;
  surFermeture: () => void;
}) {
  const [liste, setListe] = useState<ListeDirigeants>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    appeler<ListeDirigeants>('GET', `/bureau/${mandat}/dirigeants`)
      .then(setListe)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, [mandat]);

  const incomplets = liste?.Dirigeants.filter((d) => d.Manques.length) ?? [];

  return (
    <FenetreSaisie<{ Date: string | null }>
      titre="Liste des dirigeants à déclarer"
      largeur={640}
      valeurs={{ Date: aujourdhui() }}
      action={{
        texte: 'Imprimer',
        icone: ICONES.imprimer,
        bloque: !liste?.Dirigeants.length,
      }}
      enregistrer={async ({ Date }) => {
        if (liste) await imprimerListe(liste, Date ?? aujourdhui());
      }}
      surFermeture={surFermeture}
    >
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {!liste && !erreur && <Spin />}
      {liste && (
        <>
          <Typography.Paragraph>
            {liste.DroitLocal
              ? 'Association de droit local (Alsace-Moselle) : la liste est à joindre, avec le procès-verbal de l’assemblée, à la déclaration au registre des associations du tribunal judiciaire, même si les dirigeants sont reconduits.'
              : 'Loi 1901 : un changement de dirigeants se déclare dans les 3 mois au greffe des associations (en ligne ou par le Cerfa 13971*03). Cette liste peut être jointe, ou servir à remplir le téléservice.'}
          </Typography.Paragraph>
          {incomplets.length > 0 ? (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
              title="Informations à compléter (bouton « Déclaration » de chaque personne)"
              description={
                <ul style={{ margin: 0, paddingInlineStart: 20 }}>
                  {incomplets.map((d) => (
                    <li key={d.PK_UUID}>
                      {d.Nom} {d.Prenoms} : {d.Manques.join(', ')}
                    </li>
                  ))}
                </ul>
              }
            />
          ) : (
            <Alert
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
              title={`${liste.Dirigeants.length} dirigeant(s), informations complètes.`}
            />
          )}
          {!liste.Association.Numero && (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
              title={
                liste.DroitLocal
                  ? 'Numéro au registre des associations absent : à saisir dans Paramètres, Reçus fiscaux.'
                  : 'Numéro RNA absent : à saisir dans Paramètres, Reçus fiscaux.'
              }
            />
          )}
          <ChampDate
            name="Date"
            label="Liste à jour au"
            futurPermis
            rules={[{ required: true, message: 'Indiquez la date' }]}
          />
        </>
      )}
    </FenetreSaisie>
  );
}

/** Impression par le navigateur, en paysage : une ligne par dirigeant, cases vides là où il manque une information. */
async function imprimerListe(
  { DroitLocal, Association, Mandat, Dirigeants }: ListeDirigeants,
  date: string,
): Promise<void> {
  const titre = DroitLocal
    ? 'Liste des membres de la direction'
    : "Liste des personnes chargées de l'administration";
  const colonnes = [
    'Fonction',
    'Nom',
    'Prénoms',
    DroitLocal ? 'Date et lieu de naissance' : 'Profession',
    'Nationalité',
    'Domicile',
  ];
  const lignes = Dirigeants.map((d) =>
    [
      d.Fonction,
      d.Nom,
      d.Prenoms,
      DroitLocal
        ? [d.DateNaissance && dateFr(d.DateNaissance), d.LieuNaissance]
            .filter(Boolean)
            .join(' à ')
        : d.Profession,
      d.Nationalite,
      d.Domicile,
    ]
      .map((texte) => `<td>${echapper(texte)}</td>`)
      .join(''),
  )
    .map((cellules) => `<tr class="ligne">${cellules}</tr>`)
    .join('');
  const numero = Association.Numero
    ? `<p>${DroitLocal ? 'N° au registre des associations' : 'N° RNA'} : ${echapper(Association.Numero)}</p>`
    : '';

  await imprimer({
    titre,
    paysage: true,
    avant: `<p>Siège : ${echapper(Association.Siege || '—')}</p>${numero}
<p>Mandat : ${echapper(periodeMandat(Mandat, dateFr))}${
      Mandat.DateAG ? `, assemblée générale du ${dateFr(Mandat.DateAG)}` : ''
    }</p>
<p><strong>Liste à jour au ${dateFr(date)}</strong></p>`,
    tableau: `<thead><tr>${colonnes.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${lignes}</tbody>`,
    apres: `<div class="certification">
<p>Certifiée exacte, à <span class="blanc"></span> le <span class="blanc court"></span></p>
<p>Nom, qualité et signature d'un dirigeant :</p></div>`,
    styles: `
      p { margin: 0 0 6px; }
      table + .certification, .certification { margin-top: 24px; page-break-inside: avoid; }
      .certification { height: 40mm; }
      .blanc { display: inline-block; width: 60mm; border-bottom: 1px dotted #000; }
      .blanc.court { width: 35mm; }
      tbody td { height: 9mm; }`,
  });
}
