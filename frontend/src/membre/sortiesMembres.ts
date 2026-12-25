import { appeler } from '../api';
import { telechargerCsv } from '../csv';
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

/** Liste imprimée (Membres_impression_form de 4D) : coordonnées et pièces du dossier. */
export function imprimerListe(
  membres: MembreDetail[],
  titre: string,
): Promise<void> {
  const lignes = membres
    .map(
      (m) => `<tr class="ligne">
<td><strong>${echapper(m.NomComplet)}</strong><br><span class="petit">${echapper(etat(m))}</span></td>
<td>${lignesAdresse(m).map(echapper).join('<br>')}</td>
<td>${[premier(m, 'Tél'), premier(m, 'Mail')].filter(Boolean).map(echapper).join('<br>')}${
        m.ContactsDe
          ? `<br><span class="petit">(contact de ${echapper(m.ContactsDe)})</span>`
          : ''
      }</td>
<td>${echapper(m.Licence)}</td>
<td class="centre">${coche(m.CM)}</td>
<td class="centre">${coche(m.Assurance)}</td>
<td class="centre">${coche(m.DroitImage)}</td>
</tr>`,
    )
    .join('');
  return imprimer({
    titre,
    paysage: true,
    avant: `<p class="petit">${membres.length} fiche${membres.length > 1 ? 's' : ''}</p>`,
    styles: `.petit { font-size: 11px; color: #555; } .centre { text-align: center; } td { font-size: 12px; vertical-align: top; }`,
    tableau: `<thead><tr><th>Nom</th><th>Adresse</th><th>Téléphone / e-mail</th><th>Licence</th>
<th>Certificat médical</th><th>Assurance</th><th>Droit à l'image</th></tr></thead><tbody>${lignes}</tbody>`,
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
