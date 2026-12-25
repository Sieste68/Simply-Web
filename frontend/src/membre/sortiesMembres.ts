import { appeler } from '../api';
import { telechargerCsv, type ValeurCsv } from '../csv';
import { dateFr } from '../dates';
import { echapper, imprimer } from '../impression';
import type { MembreDetail } from '../types';

/** Membres de la liste affichée (même filtre, même recherche, même groupe), en détail. */
export const lireDetails = (selection: Record<string, string>) =>
  appeler<MembreDetail[]>(
    'GET',
    `/membres/details?${new URLSearchParams(selection)}`,
  );

const etat = (m: MembreDetail) =>
  m.EstUnProspect
    ? 'Prospect'
    : m.DateSortie
      ? `Sorti le ${dateFr(m.DateSortie)}`
      : m.Actif
        ? 'Actif'
        : 'Inactif';

const lignesAdresse = (m: MembreDetail) =>
  m.Adresse
    ? [
        m.Adresse.Adresse1,
        m.Adresse.Adresse2,
        `${m.Adresse.CP} ${m.Adresse.Ville}`.trim(),
        m.Adresse.Pays.toUpperCase() === 'FRANCE' ? '' : m.Adresse.Pays,
      ].filter(Boolean)
    : [];

/** Contact du type demandé (« Tél », « Mail »), le principal d'abord. */
const premier = (m: MembreDetail, type: string) =>
  m.Contacts.find((c) => c.Nature.startsWith(type))?.Coordonnee ?? '';

/** Coche imprimée d'une information oui / non. */
const coche = (oui: boolean) => (oui ? '✔' : '');

/** Export CSV de la liste affichée, toutes pages. */
export function exporterMembres(membres: MembreDetail[]): void {
  telechargerCsv(
    'Membres',
    [
      'Nom',
      'Prénom',
      'Entreprise',
      'Civilité',
      'État',
      'Date de naissance',
      "Date d'inscription",
      'Date de sortie',
      'Adresse',
      'Complément',
      'Code postal',
      'Ville',
      'Pays',
      'Téléphone',
      'E-mail',
      'Autres contacts',
      'Contacts de',
      'Licence',
      'Certificat médical',
      'Assurance',
      "Droit à l'image",
      'Facturation à',
      'Associé à',
      'Type de prospect',
      'SIREN',
    ],
    membres.map((m) => {
      const telephone = premier(m, 'Tél');
      const email = premier(m, 'Mail');
      return [
        m.Nom,
        m.Prenom,
        m.Entreprise,
        m.Entreprise && !m.Prenom ? '' : m.Civilite ? 'Monsieur' : 'Madame',
        etat(m),
        m.DatedeNaissance && dateFr(m.DatedeNaissance),
        m.DateInscription && dateFr(m.DateInscription),
        m.DateSortie && dateFr(m.DateSortie),
        m.Adresse?.Adresse1,
        m.Adresse?.Adresse2,
        m.Adresse?.CP,
        m.Adresse?.Ville,
        m.Adresse?.Pays,
        telephone,
        email,
        m.Contacts.filter(
          (c) => c.Coordonnee !== telephone && c.Coordonnee !== email,
        )
          .map((c) => `${c.Nature} : ${c.Coordonnee}`)
          .join(' | '),
        m.ContactsDe,
        m.Licence,
        m.CM,
        m.Assurance,
        m.DroitImage,
        m.FactureA,
        m.AssocieA,
        m.TypeProspect,
        m.SIREN,
      ];
    }),
  );
}

/** Colonne possible de la liste imprimée ou exportée (ListeStandard de 4D : colonnes au choix). */
export interface ColonneMembre {
  cle: string;
  titre: string;
  /** Valeur exportée. */
  csv: (m: MembreDetail) => ValeurCsv;
  /** Contenu imprimé, déjà échappé ; à défaut, la valeur exportée en texte. */
  html?: (m: MembreDetail) => string;
  centre?: boolean;
}

const texte = (v: ValeurCsv) =>
  v === null || v === undefined
    ? ''
    : typeof v === 'boolean'
      ? coche(v)
      : echapper(String(v));

/** Toutes les colonnes proposées, dans l'ordre de la fenêtre de choix. */
export const COLONNES_MEMBRES: ColonneMembre[] = [
  {
    cle: 'Nom',
    titre: 'Nom',
    csv: (m) => m.NomComplet,
    html: (m) =>
      `<strong>${echapper(m.NomComplet)}</strong><br><span class="petit">${echapper(etat(m))}</span>`,
  },
  { cle: 'NomFamille', titre: 'Nom de famille', csv: (m) => m.Nom },
  { cle: 'Prenom', titre: 'Prénom', csv: (m) => m.Prenom },
  { cle: 'Entreprise', titre: 'Entreprise', csv: (m) => m.Entreprise },
  {
    cle: 'Civilite',
    titre: 'Civilité',
    csv: (m) =>
      m.Entreprise && !m.Prenom ? '' : m.Civilite ? 'Monsieur' : 'Madame',
  },
  { cle: 'Etat', titre: 'État', csv: etat },
  {
    cle: 'Photo',
    titre: 'Photo',
    csv: (m) => m.PhotoEnregistree,
    html: (m) =>
      m.PhotoEnregistree
        ? `<img class="photo" src="/api/membres/${encodeURIComponent(m.PK_UUID)}/photo" alt="">`
        : '',
    centre: true,
  },
  {
    cle: 'Naissance',
    titre: 'Date de naissance',
    csv: (m) => m.DatedeNaissance && dateFr(m.DatedeNaissance),
  },
  {
    cle: 'Inscription',
    titre: "Date d'inscription",
    csv: (m) => m.DateInscription && dateFr(m.DateInscription),
  },
  {
    cle: 'Sortie',
    titre: 'Date de sortie',
    csv: (m) => m.DateSortie && dateFr(m.DateSortie),
  },
  {
    cle: 'Adresse',
    titre: 'Adresse',
    csv: (m) => lignesAdresse(m).join(', '),
    html: (m) => lignesAdresse(m).map(echapper).join('<br>'),
  },
  { cle: 'CP', titre: 'Code postal', csv: (m) => m.Adresse?.CP },
  { cle: 'Ville', titre: 'Ville', csv: (m) => m.Adresse?.Ville },
  { cle: 'Pays', titre: 'Pays', csv: (m) => m.Adresse?.Pays },
  {
    cle: 'TelEmail',
    titre: 'Téléphone / e-mail',
    csv: (m) =>
      [premier(m, 'Tél'), premier(m, 'Mail')].filter(Boolean).join(' | '),
    html: (m) =>
      `${[premier(m, 'Tél'), premier(m, 'Mail')].filter(Boolean).map(echapper).join('<br>')}${
        m.ContactsDe
          ? `<br><span class="petit">(contact de ${echapper(m.ContactsDe)})</span>`
          : ''
      }`,
  },
  { cle: 'Telephone', titre: 'Téléphone', csv: (m) => premier(m, 'Tél') },
  { cle: 'Email', titre: 'E-mail', csv: (m) => premier(m, 'Mail') },
  {
    cle: 'Contacts',
    titre: 'Tous les contacts',
    csv: (m) =>
      m.Contacts.map((c) => `${c.Nature} : ${c.Coordonnee}`).join(' | '),
    html: (m) =>
      m.Contacts.map(
        (c) =>
          `<span class="petit">${echapper(c.Nature)} :</span> ${echapper(c.Coordonnee)}`,
      ).join('<br>'),
  },
  { cle: 'Licence', titre: 'Licence', csv: (m) => m.Licence },
  { cle: 'CM', titre: 'Certificat médical', csv: (m) => m.CM, centre: true },
  {
    cle: 'Assurance',
    titre: 'Assurance',
    csv: (m) => m.Assurance,
    centre: true,
  },
  {
    cle: 'DroitImage',
    titre: "Droit à l'image",
    csv: (m) => m.DroitImage,
    centre: true,
  },
  { cle: 'FactureA', titre: 'Facturation à', csv: (m) => m.FactureA },
  { cle: 'AssocieA', titre: 'Associé à', csv: (m) => m.AssocieA },
  {
    cle: 'TypeProspect',
    titre: 'Type de prospect',
    csv: (m) => m.TypeProspect,
  },
  { cle: 'SIREN', titre: 'SIREN', csv: (m) => m.SIREN },
  { cle: 'SIRET', titre: 'SIRET', csv: (m) => m.SIRET },
  {
    cle: 'Signature',
    titre: 'Signature',
    csv: () => '',
    html: () => '<div class="signature"></div>',
  },
];

/** Colonnes de la « Liste des membres », et proposées tant que l'utilisateur n'a rien choisi. */
export const COLONNES_DEFAUT = [
  'Nom',
  'Adresse',
  'TelEmail',
  'Licence',
  'CM',
  'Assurance',
  'DroitImage',
];

/** Colonnes connues, dans l'ordre donné (une clé disparue d'une version à l'autre est ignorée). */
export const colonnesDe = (cles: string[]) =>
  cles.flatMap((c) => COLONNES_MEMBRES.filter((x) => x.cle === c));

/** Export CSV des colonnes choisies. */
export function exporterColonnes(
  membres: MembreDetail[],
  cles: string[],
): void {
  const colonnes = colonnesDe(cles).filter((c) => c.cle !== 'Signature');
  telechargerCsv(
    'Membres',
    colonnes.map((c) => c.titre),
    membres.map((m) => colonnes.map((c) => c.csv(m))),
  );
}

/** Liste imprimée (Membres_impression_form de 4D) avec les colonnes choisies ; paysage au-delà de 6 colonnes. */
export function imprimerListe(
  membres: MembreDetail[],
  titre: string,
  cles: string[] = COLONNES_DEFAUT,
): Promise<void> {
  const colonnes = colonnesDe(cles);
  const cellule = (c: ColonneMembre, m: MembreDetail) =>
    `<td${c.centre ? ' class="centre"' : ''}>${c.html ? c.html(m) : texte(c.csv(m))}</td>`;
  const lignes = membres
    .map(
      (m) =>
        `<tr class="ligne">${colonnes.map((c) => cellule(c, m)).join('')}</tr>`,
    )
    .join('');
  return imprimer({
    titre,
    paysage: colonnes.length > 6,
    avant: `<p class="petit">${membres.length} fiche${membres.length > 1 ? 's' : ''}</p>`,
    styles: `.petit { font-size: 11px; color: #555; } .centre { text-align: center; } td { font-size: 12px; vertical-align: top; }
img.photo { width: 40px; height: 48px; object-fit: cover; } .signature { min-width: 110px; height: 28px; }`,
    tableau: `<thead><tr>${colonnes.map((c) => `<th>${echapper(c.titre)}</th>`).join('')}</tr></thead><tbody>${lignes}</tbody>`,
  });
}

/** Annuaire avec photos (Membres_impression_liste de 4D) : une carte par membre. */
export function imprimerAnnuaire(
  membres: MembreDetail[],
  titre: string,
): Promise<void> {
  const cartes = membres
    .map((m) => {
      const lien = [
        m.FactureA && `Facturation à ${m.FactureA}`,
        m.AssocieA && `Associé à ${m.AssocieA}`,
      ].filter(Boolean) as string[];
      const photo = m.PhotoEnregistree
        ? `<img src="/api/membres/${encodeURIComponent(m.PK_UUID)}/photo" alt="">`
        : `<div class="sans-photo"></div>`;
      return `<div class="carte">${photo}<div>
<strong>${echapper(m.NomComplet)}</strong>
${lien.map((l) => `<div class="petit">${echapper(l)}</div>`).join('')}
<div>${lignesAdresse(m).map(echapper).join('<br>') || '<span class="petit">Aucune adresse</span>'}</div>
<div>${m.Contacts.map((c) => echapper(c.Coordonnee)).join('<br>')}</div>
</div></div>`;
    })
    .join('');
  return imprimer({
    titre,
    // Cartes sur deux colonnes, dans une seule cellule (le cadre commun attend un tableau)
    tableau: `<tbody><tr><td class="annuaire"><div class="grille">${cartes}</div></td></tr></tbody>`,
    styles: `td.annuaire { border: 0; padding: 0; }
.grille { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.carte { display: flex; gap: 10px; border: 1px solid #999; border-radius: 6px; padding: 8px; break-inside: avoid; font-size: 12px; }
.carte img, .sans-photo { width: 60px; height: 72px; object-fit: cover; flex: none; background: #eee; border-radius: 4px; }
.petit { font-size: 11px; color: #555; }`,
  });
}
