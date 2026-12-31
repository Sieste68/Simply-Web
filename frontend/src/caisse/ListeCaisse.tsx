import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Input,
  Segmented,
  Select,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import type { Key } from 'react';
import { appeler, messageErreur } from '../api';
import { useAdministrateur, usePeutCorrigerCaisse } from '../connecte';
import { adresseAide } from '../guide';
import {
  ChoixColonnes,
  useColonnesEcran,
  type ColonneEcran,
} from '../ChoixColonnes';
import {
  type Colonne,
  colonneMontant,
  exporterColonnes,
  imprimerColonnes,
  titreListe,
} from '../colonnes';
import { enEuros, telechargerCsv } from '../csv';
import { dateFr } from '../dates';
import { FenetreDon } from '../dons/FenetreDon';
import { FenetreFacture } from '../factures/FenetreFacture';
import { Motif } from '../factures/Reglements';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterEuros } from '../montants';
import { useImputations } from '../paiement';
import { useReglagesTVA } from '../taux';
import type { Mouvement } from '../types';
import { useListe } from '../useListe';
import { ChampPeriode } from './ChampPeriode';
import { Corrections } from './Corrections';
import { Graphique } from './Graphique';
import { Imputations } from './Imputations';
import { imprimerJournal } from './Journal';
import { Justificatifs } from './Justificatifs';
import { FenetreInverse, FenetreVerification } from './Verification';
import { FenetreClassement, FenetreMouvement } from './FenetreMouvement';
import { trierPar } from '../tri';

const FILTRES = [
  { value: 'tous', label: 'Tous' },
  { value: 'recettes', label: 'Recettes' },
  { value: 'depenses', label: 'Dépenses' },
  { value: 'averifier', label: 'À vérifier' },
];

type Champ = 'MontantHT' | 'MontantTVA' | 'MontantTTC';

/** Une dépense se déduit : la somme de la liste est le résultat. */
const valeur = (m: Mouvement, champ: Champ) =>
  m.Recette || !m[champ] ? m[champ] : -m[champ];

/** Somme en centimes : pas d'écart d'arrondi. */
const somme = (mouvements: Mouvement[], champ: Champ) =>
  mouvements.reduce((s, m) => s + Math.round(valeur(m, champ) * 100), 0) / 100;

/** Colonnes totalisées en bas de la liste. */
const TOTAUX: Record<string, Champ | undefined> = {
  HT: 'MontantHT',
  TVA: 'MontantTVA',
  TTC: 'MontantTTC',
};

const nature = (m: Mouvement) =>
  m.Annulation === 'inverse'
    ? 'Annulation'
    : !m.Recette
      ? 'Dépense'
      : m.MontantTTC < 0
        ? 'Remboursement'
        : 'Recette';

interface SoldeCaisse {
  DateDepart: string;
  SoldeDepart: number;
  Recettes: number;
  Depenses: number;
  Solde: number;
  Au: string;
}

/**
 * Argent disponible : solde de départ (Paramètres, Facturation) + recettes − dépenses depuis, quels que soient
 * les filtres. Rien sans solde de départ. Relu à chaque rechargement de la liste.
 */
function SoldeDisponible({ lignes }: { lignes: Mouvement[] }) {
  const [solde, setSolde] = useState<SoldeCaisse | null>(null);

  useEffect(() => {
    appeler<{ Solde: SoldeCaisse | null }>('GET', '/caisse/solde')
      .then(({ Solde }) => setSolde(Solde))
      .catch(() => setSolde(null));
  }, [lignes]);

  if (!solde) return null;
  return (
    <Statistic
      title={
        <span
          title={`Solde de départ au ${dateFr(solde.DateDepart)} : ${formaterEuros(solde.SoldeDepart)} ; depuis : recettes ${formaterEuros(solde.Recettes)}, dépenses ${formaterEuros(solde.Depenses)}. Tous les mouvements, quels que soient les filtres.`}
        >
          Solde au {dateFr(solde.Au)}
        </span>
      }
      value={solde.Solde}
      formatter={() => formaterEuros(solde.Solde)}
      styles={{ content: { fontSize: 20 } }}
      style={{ borderInlineStart: '1px solid #d9d9d9', paddingInlineStart: 24 }}
    />
  );
}

type Fenetre =
  | { genre: 'saisie'; mouvement?: Partial<Mouvement> }
  | {
      genre: 'classement' | 'retrait' | 'inverse' | 'justificatifs';
      mouvement: Mouvement;
    }
  | { genre: 'facture' | 'don'; id: string }
  | { genre: 'verification'; mouvements: Mouvement[] }
  | { genre: 'corrections' | 'imputations' | 'graphique' };

/** Journal des recettes et des dépenses, tous moyens de paiement confondus. */
export function ListeCaisse() {
  const { message } = App.useApp();
  const administrateur = useAdministrateur();
  const corriger = usePeutCorrigerCaisse();
  const regime = useReglagesTVA()?.ExonerationTVA;
  const [filtre, setFiltre] = useState('tous');
  const [periode, setPeriode] = useState({ du: '', au: '' });
  const [imputation, setImputation] = useState('');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [fenetre, setFenetre] = useState<Fenetre>();
  const [choisis, setChoisis] = useState<Key[]>([]);
  const [colonnes, setColonnes] = useState(false);
  const [version, setVersion] = useState(0);
  const imputations = useImputations(version);
  const criteres = { filtre, ...periode, imputation, recherche };
  const { lignes, chargement, erreur, recharger } = useListe<Mouvement>(
    '/caisse',
    // Un critère vide n'est pas envoyé
    Object.fromEntries(Object.entries(criteres).filter(([, v]) => v)),
  );

  // Recherche lancée après une courte pause dans la frappe
  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  const actualiser = () => {
    setChoisis([]);
    setVersion((v) => v + 1);
    recharger();
  };
  const fermer = () => setFenetre(undefined);
  // Un mouvement caché par un filtre n'est jamais vérifié sans être vu
  const aVerifier = lignes.filter(
    (m) => !m.Verifie && choisis.includes(m.PK_UUID),
  );
  const recettes = lignes.filter((m) => m.Recette);
  const depenses = lignes.filter((m) => !m.Recette);

  const montant = (champ: Champ): ColonneEcran<Mouvement>['colonne'] => ({
    sorter: trierPar<Mouvement>((l) => valeur(l, champ)),
    align: 'right' as const,
    width: 100,
    render: (_: unknown, m: Mouvement) => formaterEuros(valeur(m, champ)),
  });

  /** Colonnes au choix ; la date et les actions restent affichées, la description aussi (justificatifs). */
  const catalogue: ColonneEcran<Mouvement>[] = [
    {
      cle: 'Sens',
      titre: 'Sens',
      colonne: {
        sorter: trierPar<Mouvement>((l) => nature(l)),
        width: 140,
        render: (_, m) => (
          <>
            <Tag
              color={
                m.Annulation === 'inverse'
                  ? 'default'
                  : !m.Recette
                    ? 'red'
                    : m.MontantTTC < 0
                      ? 'orange'
                      : 'green'
              }
            >
              {nature(m)}
            </Tag>
            {m.Verifie && (
              <div title={`Vérifié le ${dateFr(m.DateVerification)}`}>
                <Typography.Text type="secondary">
                  {m.Annulation === 'annule' ? 'Annulé' : 'Vérifié'}
                </Typography.Text>
              </div>
            )}
          </>
        ),
      },
    },
    {
      cle: 'Description',
      titre: 'Description',
      fixe: true,
      colonne: {
        sorter: trierPar<Mouvement>((l) => l.Description),
        render: (_, m) => (
          <>
            <div>{m.Description}</div>
            <Typography.Text type="secondary">
              {[
                // Déjà dans la description d'un règlement
                !m.Facture &&
                  [m.TypePaiement, m.NumeroCheque].filter(Boolean).join(' '),
                m.PieceNumero && `Pièce ${m.PieceNumero}`,
                m.CotisationSociale && 'Soumis à cotisation',
              ]
                .filter(Boolean)
                .join(' - ')}
            </Typography.Text>
            <div>
              <Button
                type="link"
                size="small"
                icon={ICONES.joindre}
                style={{ paddingInline: 0 }}
                aria-label={`Justificatifs de ${m.Description} : ${m.NbJustificatifs}`}
                onClick={() =>
                  setFenetre({ genre: 'justificatifs', mouvement: m })
                }
              >
                {m.NbJustificatifs === 0
                  ? 'Joindre un justificatif'
                  : `${m.NbJustificatifs} justificatif${m.NbJustificatifs > 1 ? 's' : ''}`}
              </Button>
            </div>
          </>
        ),
      },
    },
    {
      cle: 'Imputation',
      titre: 'Imputation',
      colonne: {
        sorter: trierPar<Mouvement>((l) => l.CodeImputation),
        width: 110,
        dataIndex: 'CodeImputation',
      },
    },
    { cle: 'HT', titre: 'HT', colonne: montant('MontantHT') },
    { cle: 'TVA', titre: 'TVA', colonne: montant('MontantTVA') },
    { cle: 'TTC', titre: 'TTC', colonne: montant('MontantTTC') },
  ];
  const ecran = useColonnesEcran('ecranCaisse', catalogue);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Caisse
        </Typography.Title>
        <Flex gap={8} wrap>
          {ecran.bouton}
          <Button
            icon={ICONES.graphique}
            onClick={() => setFenetre({ genre: 'graphique' })}
          >
            Graphique
          </Button>
          <Button
            icon={ICONES.classer}
            onClick={() => setFenetre({ genre: 'imputations' })}
          >
            Imputations
          </Button>
          <Button
            icon={ICONES.historique}
            onClick={() => setFenetre({ genre: 'corrections' })}
          >
            Corrections
          </Button>
          <Button
            icon={ICONES.exporter}
            disabled={chargement || !lignes.length}
            onClick={() => exporter(lignes)}
          >
            Exporter la liste
          </Button>
          <Button
            icon={ICONES.imprimer}
            disabled={chargement || !lignes.length}
            onClick={() =>
              imprimerJournal(lignes, criteres).catch((e: unknown) =>
                message.error(messageErreur(e)),
              )
            }
          >
            Imprimer le journal
          </Button>
          <Button
            icon={ICONES.colonnes}
            disabled={chargement || !lignes.length}
            onClick={() => setColonnes(true)}
          >
            Imprimer ou exporter au choix…
          </Button>
          <Button
            icon={ICONES.present}
            disabled={chargement || !aVerifier.length}
            title="Cochez d'abord les mouvements dans la liste"
            onClick={() =>
              setFenetre({ genre: 'verification', mouvements: aVerifier })
            }
          >
            Vérifier{aVerifier.length > 0 && ` (${aVerifier.length})`}
          </Button>
          <Button
            type="primary"
            icon={ICONES.ajouter}
            onClick={() => setFenetre({ genre: 'saisie' })}
          >
            Nouveau mouvement
          </Button>
        </Flex>
      </Flex>
      <Flex gap={16} wrap style={{ marginBlock: 16 }}>
        <Segmented options={FILTRES} value={filtre} onChange={setFiltre} />
        <ChampPeriode surChoix={setPeriode} />
        <Select
          allowClear
          showSearch
          aria-label="Code d'imputation"
          placeholder="Toutes les imputations"
          style={{ width: 210 }}
          options={imputations.map((value) => ({ value, label: value }))}
          value={imputation || undefined}
          onChange={(choisie?: string) => setImputation(choisie ?? '')}
        />
        <Input.Search
          allowClear
          aria-label="Rechercher un mouvement"
          placeholder="Description, pièce, chèque"
          maxLength={100}
          style={{ width: 240 }}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
        />
      </Flex>
      {/* Article 286 du CGI : seules les associations soumises à la TVA (en tout ou en partie) peuvent être concernées */}
      {(regime === 'aucune' || regime === 'mixte') && (
        <Alert
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 16 }}
          title="Une aide au suivi, pas une caisse certifiée"
          description={
            <>
              Cette caisse n'est ni certifiée ni attestée au sens de l'article
              286 du code général des impôts. Une association soumise à la TVA
              qui encaisse des particuliers autrement que par la banque (espèces
              notamment) doit utiliser un système de caisse certifié ou attesté
              pour ces encaissements.{' '}
              <a
                href={`${adresseAide('caisse', administrateur)}#une-aide-au-suivi-pas-une-caisse-certifiee`}
                target="_blank"
                rel="noreferrer"
              >
                En savoir plus
              </a>
            </>
          }
        />
      )}
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Flex gap={48} wrap role="group" aria-label="Totaux TTC de la liste">
        {(
          [
            ['Recettes', somme(recettes, 'MontantTTC')],
            ['Dépenses', somme(depenses, 'MontantTTC')],
            ['Résultat', somme(lignes, 'MontantTTC')],
          ] as const
        ).map(([titre, total]) => (
          <Statistic
            key={titre}
            title={`${titre} TTC`}
            value={total}
            formatter={() => formaterEuros(total)}
            styles={{ content: { fontSize: 20 } }}
          />
        ))}
        <SoldeDisponible lignes={lignes} />
      </Flex>
      <Table<Mouvement>
        rowKey="PK_UUID"
        loading={chargement}
        dataSource={lignes}
        scroll={{ x: 1170 }}
        style={{ marginTop: 16 }}
        rowSelection={{
          columnWidth: 40,
          selectedRowKeys: aVerifier.map((m) => m.PK_UUID),
          onChange: setChoisis,
          getCheckboxProps: (m) => ({
            disabled: m.Verifie,
            'aria-label': `Choisir ${m.Description}`,
          }),
        }}
        pagination={{
          defaultPageSize: 50,
          showTotal: (nb) => `${nb} mouvement${nb > 1 ? 's' : ''}`,
        }}
        locale={{
          emptyText:
            recherche || imputation || periode.du || periode.au
              ? 'Aucun résultat pour ces critères'
              : 'Aucun mouvement dans cette liste',
        }}
        columns={[
          {
            title: 'Date',
            width: 105,
            sorter: trierPar<Mouvement>((l) => l.DateEmission),
            render: (_, m) => dateFr(m.DateEmission),
          },
          ...ecran.colonnes,
          {
            title: 'Actions',
            align: 'right',
            width: 305,
            render: (_, m) => (
              <Actions
                mouvement={m}
                corriger={corriger}
                surChoix={setFenetre}
              />
            ),
          },
        ]}
        summary={() =>
          lignes.length > 1 && (
            <Table.Summary.Row>
              {/* Case à cocher et date ; puis une case par colonne choisie */}
              <Table.Summary.Cell index={0} colSpan={2}>
                <strong>Résultat de la liste</strong>
              </Table.Summary.Cell>
              {ecran.cles.map((cle, i) => {
                const champ = TOTAUX[cle];
                return (
                  <Table.Summary.Cell key={cle} index={i + 1} align="right">
                    {champ && (
                      <strong>{formaterEuros(somme(lignes, champ))}</strong>
                    )}
                  </Table.Summary.Cell>
                );
              })}
              <Table.Summary.Cell index={ecran.cles.length + 1} />
            </Table.Summary.Row>
          )
        }
      />
      {fenetre?.genre === 'saisie' && (
        <FenetreMouvement
          mouvement={fenetre.mouvement}
          surFermeture={fermer}
          surEnregistrement={() => {
            message.success('Mouvement enregistré');
            actualiser();
          }}
        />
      )}
      {fenetre?.genre === 'classement' && (
        <FenetreClassement
          mouvement={fenetre.mouvement}
          surFermeture={fermer}
          surEnregistrement={actualiser}
        />
      )}
      {fenetre?.genre === 'retrait' && (
        <FenetreSaisie<{ Motif: string }>
          titre="Retirer ce mouvement ?"
          action={{ texte: 'Retirer', icone: ICONES.supprimer, danger: true }}
          valeurs={{}}
          surFermeture={fermer}
          enregistrer={async (motif) => {
            await appeler(
              'POST',
              `/caisse/${fenetre.mouvement.PK_UUID}/retrait`,
              motif,
            );
            message.success('Mouvement retiré');
            actualiser();
          }}
        >
          <p>
            {fenetre.mouvement.Description} :{' '}
            <strong>{formaterEuros(fenetre.mouvement.MontantTTC)}</strong>. Il
            restera visible dans les corrections.
          </p>
          <Motif />
        </FenetreSaisie>
      )}
      {fenetre?.genre === 'justificatifs' && (
        <Justificatifs
          mouvement={fenetre.mouvement}
          surFermeture={fermer}
          surChangement={recharger}
        />
      )}
      {fenetre?.genre === 'verification' && (
        <FenetreVerification
          mouvements={fenetre.mouvements}
          surFermeture={fermer}
          surVerification={actualiser}
        />
      )}
      {fenetre?.genre === 'inverse' && (
        <FenetreInverse
          mouvement={fenetre.mouvement}
          surFermeture={fermer}
          surAnnulation={actualiser}
        />
      )}
      {fenetre?.genre === 'facture' && (
        <FenetreFacture
          id={fenetre.id}
          surFermeture={fermer}
          surEnregistrement={actualiser}
        />
      )}
      {fenetre?.genre === 'don' && (
        <FenetreDon
          id={fenetre.id}
          surFermeture={fermer}
          surEnregistrement={actualiser}
        />
      )}
      {fenetre?.genre === 'graphique' && <Graphique surFermeture={fermer} />}
      {fenetre?.genre === 'imputations' && (
        <Imputations
          surFermeture={fermer}
          surChangement={() => {
            // Le code choisi dans le filtre n'existe peut-être plus
            setImputation('');
            actualiser();
          }}
        />
      )}
      {fenetre?.genre === 'corrections' && (
        <Corrections surFermeture={fermer} />
      )}
      {colonnes && (
        <ChoixColonnes
          liste="caisse"
          catalogue={COLONNES_CAISSE}
          defaut={COLONNES_CAISSE_DEFAUT}
          surFermeture={() => setColonnes(false)}
          surExporter={async (cles) =>
            exporterColonnes('Caisse', lignes, COLONNES_CAISSE, cles)
          }
          surImprimer={(cles) =>
            imprimerColonnes({
              titre: titreListe('Caisse', [
                FILTRES.find((f) => f.value === filtre)?.label,
                periode.du && `à partir du ${dateFr(periode.du)}`,
                periode.au && `jusqu'au ${dateFr(periode.au)}`,
                imputation && `imputation « ${imputation} »`,
                recherche && `recherche « ${recherche} »`,
              ]),
              lignes,
              catalogue: COLONNES_CAISSE,
              cles,
              compte: `${lignes.length} mouvement${lignes.length > 1 ? 's' : ''} (dépenses en négatif dans les totaux HT, TVA et TTC)`,
            }).catch((e: unknown) => {
              message.error(messageErreur(e));
            })
          }
        />
      )}
      {ecran.fenetre}
    </Card>
  );
}

function Actions({
  mouvement: m,
  corriger,
  surChoix,
}: {
  mouvement: Mouvement;
  /** Faux : Modifier, Inverser et Retirer masqués (corrections réservées, Contrôle des sceaux). */
  corriger: boolean;
  surChoix: (fenetre: Fenetre) => void;
}) {
  const bouton = (
    texte: string,
    icone: keyof typeof ICONES,
    fenetre: Fenetre,
    danger = false,
  ) => (
    <Button
      type="link"
      size="small"
      danger={danger}
      icon={ICONES[icone]}
      onClick={() => surChoix(fenetre)}
    >
      {texte}
    </Button>
  );

  return (
    <>
      {!m.Verifie &&
        (m.Lie
          ? bouton('Classer', 'classer', { genre: 'classement', mouvement: m })
          : corriger &&
            bouton('Modifier', 'modifier', { genre: 'saisie', mouvement: m }))}
      {m.Facture &&
        bouton('Facture', 'afficher', {
          genre: 'facture',
          id: m.Facture.PK_UUID,
        })}
      {m.Don &&
        bouton(`Don n° ${m.Don.ID_Don}`, 'dons', {
          genre: 'don',
          id: m.Don.PK_UUID,
        })}
      {/* Copier un règlement de facture compterait deux fois la même somme */}
      {!m.Lie &&
        m.Annulation !== 'inverse' &&
        bouton('Dupliquer', 'dupliquer', {
          genre: 'saisie',
          mouvement: {
            ...m,
            PK_UUID: undefined,
            NumeroCheque: '',
            PieceNumero: '',
          },
        })}
      {corriger &&
        m.Verifie &&
        !m.Annulation &&
        bouton('Inverser', 'inverser', { genre: 'inverse', mouvement: m })}
      {corriger &&
        !m.Verifie &&
        !m.Lie &&
        bouton(
          'Retirer',
          'supprimer',
          { genre: 'retrait', mouvement: m },
          true,
        )}
    </>
  );
}

/** Exporte la liste affichée, toutes pages comprises (Export_Caisse dans 4D). */
function exporter(mouvements: Mouvement[]): void {
  telechargerCsv(
    'Caisse',
    [
      'Date',
      'Sens',
      'Description',
      'Total HT',
      'TVA',
      'Total TTC',
      'Paiement',
      'N° de chèque',
      'Imputation',
      'N° de pièce',
      'Soumis à cotisation',
      'Vérifié le',
      'Annulé',
      'Justificatifs',
    ],
    mouvements.map((m) => [
      dateFr(m.DateEmission),
      nature(m),
      m.Description,
      enEuros(valeur(m, 'MontantHT')),
      enEuros(valeur(m, 'MontantTVA')),
      enEuros(valeur(m, 'MontantTTC')),
      m.TypePaiement,
      m.NumeroCheque,
      m.CodeImputation,
      m.PieceNumero,
      m.CotisationSociale,
      dateFr(m.DateVerification) || (m.Verifie ? 'Oui' : ''),
      m.Annulation === 'annule',
      m.NbJustificatifs,
    ]),
  );
}

/** Colonnes proposées pour la caisse ; HT, TVA et TTC signés (dépense en négatif), recettes et dépenses à part. */
const COLONNES_CAISSE: Colonne<Mouvement>[] = [
  { cle: 'Date', titre: 'Date', csv: (m) => dateFr(m.DateEmission) },
  { cle: 'Sens', titre: 'Sens', csv: nature },
  { cle: 'Description', titre: 'Description', csv: (m) => m.Description },
  colonneMontant('Recette', 'Recette TTC', (m) =>
    m.Recette ? m.MontantTTC : null,
  ),
  colonneMontant('Depense', 'Dépense TTC', (m) =>
    m.Recette ? null : m.MontantTTC,
  ),
  colonneMontant('HT', 'Total HT', (m) => valeur(m, 'MontantHT')),
  colonneMontant('TVA', 'TVA', (m) => valeur(m, 'MontantTVA')),
  colonneMontant('TTC', 'Total TTC', (m) => valeur(m, 'MontantTTC')),
  { cle: 'Paiement', titre: 'Paiement', csv: (m) => m.TypePaiement },
  { cle: 'Cheque', titre: 'N° de chèque', csv: (m) => m.NumeroCheque },
  { cle: 'Imputation', titre: 'Imputation', csv: (m) => m.CodeImputation },
  { cle: 'Piece', titre: 'N° de pièce', csv: (m) => m.PieceNumero },
  {
    cle: 'Origine',
    titre: 'Origine',
    csv: (m) =>
      m.Facture
        ? `Facture ${m.Facture.IDFacture || '(brouillon)'}`
        : m.Don
          ? `Don n° ${m.Don.ID_Don}`
          : '',
  },
  {
    cle: 'Cotisation',
    titre: 'Soumis à cotisation',
    csv: (m) => m.CotisationSociale,
    centre: true,
  },
  {
    cle: 'Verification',
    titre: 'Vérifié le',
    csv: (m) => dateFr(m.DateVerification) || (m.Verifie ? 'Oui' : ''),
  },
  {
    cle: 'Annule',
    titre: 'Annulé',
    csv: (m) => m.Annulation === 'annule',
    centre: true,
  },
  {
    cle: 'Justificatifs',
    titre: 'Justificatifs',
    csv: (m) => m.NbJustificatifs,
    centre: true,
  },
];

const COLONNES_CAISSE_DEFAUT = [
  'Date',
  'Description',
  'Recette',
  'Depense',
  'Paiement',
  'Imputation',
  'Piece',
];
