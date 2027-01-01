import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Form,
  Input,
  Select,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { appeler } from '../api';
import { enEuros, telechargerCsv } from '../csv';
import { dateFr } from '../dates';
import { BoutonEnvoi } from '../factures/Envoi';
import { Motif } from '../factures/Reglements';
import { ICONES } from '../icones';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import { formaterEuros } from '../montants';
import type { Don } from '../types';
import { useListe } from '../useListe';
import { useColonnesEcran, type ColonneEcran } from '../ChoixColonnes';
import { FenetreDon } from './FenetreDon';
import { FenetreRecu } from './FenetreRecu';
import { libelleForme, libelleNature, nomDonateur } from './libelles';
import { Recapitulatif } from './Recapitulatif';
import { EnvoiRecus } from './EnvoiRecus';
import { Graphique } from './Graphique';
import { RecusPeriode } from './RecusPeriode';
import { douzeDerniersMois } from './rythmeEnvois';
import { Registre } from './Registre';
import { trierPar } from '../tri';

type Fenetre =
  | { genre: 'saisie'; don?: Don }
  | {
      genre:
        | 'recusPeriode'
        | 'recapitulatif'
        | 'registre'
        | 'envoiRecus'
        | 'graphique';
    }
  | { genre: 'retrait' | 'annulation' | 'recu' | 'annulationRecu'; don: Don };

/** Ce que l'écran des réglages des reçus signale. */
interface EtatRecus {
  Manques: string[];
  Veille: { Changements: string[] };
}

/** Dons reçus et leurs reçus fiscaux : par don ou par période (reçu annuel), particuliers et entreprises. */
export function ListeDons() {
  const { message } = App.useApp();
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [annee, setAnnee] = useState<number>();
  const [etatRecu, setEtatRecu] = useState<'sans' | 'avec'>();
  const [fenetre, setFenetre] = useState<Fenetre>();
  const [recus, setRecus] = useState<EtatRecus>();
  /** Reçus des 12 derniers mois qui ont une adresse e-mail et ne sont jamais partis. */
  const [nonEnvoyes, setNonEnvoyes] = useState(0);
  const { lignes, chargement, erreur, recharger } = useListe<Don>(
    '/dons',
    recherche ? { recherche } : {},
  );

  // Relu avec la liste : après une délivrance, une annulation ou un envoi
  useEffect(() => {
    appeler<{ Recus: { Email: string; DernierEnvoi: string | null }[] }>(
      'GET',
      `/dons/recus/envois?${new URLSearchParams(douzeDerniersMois()).toString()}`,
    )
      .then(({ Recus }) =>
        setNonEnvoyes(Recus.filter((r) => r.Email && !r.DernierEnvoi).length),
      )
      .catch(() => setNonEnvoyes(0));
  }, [lignes]);

  useEffect(() => {
    appeler<EtatRecus>('GET', '/parametres/recus-fiscaux')
      .then(setRecus)
      .catch(() => setRecus(undefined));
  }, []);

  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  const annees = useMemo(
    () =>
      [...new Set(lignes.map((d) => Number(d.DateDuDon?.slice(0, 4))))]
        .filter(Boolean)
        .sort((a, b) => b - a),
    [lignes],
  );
  const affiches = lignes.filter(
    (d) =>
      (!annee || d.DateDuDon?.startsWith(String(annee))) &&
      (!etatRecu || (etatRecu === 'avec' ? !!d.Recu : !d.Recu && !d.Annule)),
  );
  const comptes = affiches.filter((d) => !d.Annule);
  const total = (dons: Don[]) =>
    dons.reduce((s, d) => s + Math.round(d.Montant * 100), 0) / 100;
  const fermer = () => setFenetre(undefined);

  /** Colonnes au choix ; le n° et les actions restent affichés, le reçu fiscal aussi (délivrance). */
  const catalogue: ColonneEcran<Don>[] = [
    {
      cle: 'Date',
      titre: 'Date',
      colonne: {
        sorter: trierPar<Don>((l) => l.DateDuDon),
        width: 105,
        render: (_, d) => dateFr(d.DateDuDon),
      },
    },
    {
      cle: 'Donateur',
      titre: 'Donateur',
      colonne: {
        sorter: trierPar<Don>((l) => nomDonateur(l)),
        render: (_, d) => (
          <>
            <div>
              {nomDonateur(d)}
              {d.Entreprise && (
                <Tag style={{ marginInlineStart: 8 }}>Entreprise</Tag>
              )}
              {d.MembreUUID && (
                <Tag color="blue" style={{ marginInlineStart: 8 }}>
                  Membre
                </Tag>
              )}
            </div>
            <Typography.Text type="secondary">
              {[d.CP, d.Ville].filter(Boolean).join(' ')}
            </Typography.Text>
          </>
        ),
      },
    },
    {
      cle: 'Nature',
      titre: 'Nature',
      colonne: {
        sorter: trierPar<Don>((l) => libelleNature(l.Nature)),
        render: (_, d) => (
          <>
            <div>
              {libelleNature(d.Nature)}
              {d.FactureUUID && (
                <Tag
                  color="purple"
                  style={{ marginInlineStart: 8 }}
                  title={d.Detail}
                >
                  Cotisation
                </Tag>
              )}
            </div>
            <Typography.Text type="secondary">
              {[d.TypePaiement, d.NumeroCheque].filter(Boolean).join(' ')}
            </Typography.Text>
          </>
        ),
      },
    },
    {
      cle: 'Montant',
      titre: 'Montant',
      colonne: {
        sorter: trierPar<Don>((l) => l.Montant),
        align: 'right',
        width: 120,
        render: (_, d) =>
          d.Annule ? (
            <Typography.Text delete>{formaterEuros(d.Montant)}</Typography.Text>
          ) : (
            formaterEuros(d.Montant)
          ),
      },
    },
    {
      cle: 'Caisse',
      titre: 'Caisse',
      colonne: {
        sorter: trierPar<Don>((l) =>
          l.Annule
            ? 'Annulé'
            : !l.Mouvement
              ? ''
              : l.Mouvement.Verifie
                ? 'Vérifié'
                : 'À vérifier',
        ),
        width: 105,
        render: (_, d) =>
          d.Annule ? (
            <Tag color="red">Annulé</Tag>
          ) : !d.Mouvement ? (
            <Typography.Text
              type="secondary"
              title={
                d.FactureUUID
                  ? 'Encaissé par les règlements de la facture'
                  : undefined
              }
            >
              {d.FactureUUID ? 'Par la facture' : '-'}
            </Typography.Text>
          ) : d.Mouvement.Verifie ? (
            <Tag color="green">Vérifié</Tag>
          ) : (
            <Tag>À vérifier</Tag>
          ),
      },
    },
    {
      cle: 'Recu',
      titre: 'Reçu fiscal',
      fixe: true,
      colonne: {
        sorter: trierPar<Don>((l) => l.Recu?.Numero),
        width: 150,
        render: (_, d) => (
          <>
            {d.Recu ? (
              <>
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.pdf}
                  href={`/api/dons/${d.PK_UUID}/recu`}
                  target="_blank"
                  style={{ paddingInline: 0 }}
                >
                  {d.Recu.Numero}
                </Button>
                <div>
                  <Button
                    type="link"
                    size="small"
                    danger
                    style={{ paddingInline: 0 }}
                    onClick={() =>
                      setFenetre({ genre: 'annulationRecu', don: d })
                    }
                  >
                    Annuler le reçu
                  </Button>
                </div>
              </>
            ) : d.Annule ? (
              <Typography.Text type="secondary">-</Typography.Text>
            ) : (
              <Button
                size="small"
                icon={ICONES.emettre}
                onClick={() => setFenetre({ genre: 'recu', don: d })}
              >
                Délivrer
              </Button>
            )}
            {d.RecusAnnules.length > 0 && (
              <div>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  Annulé : {d.RecusAnnules.join(', ')}
                </Typography.Text>
              </div>
            )}
          </>
        ),
      },
    },
  ];
  const ecran = useColonnesEcran('ecranDons', catalogue);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Dons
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
            icon={ICONES.exporter}
            disabled={chargement || !affiches.length}
            onClick={() => exporter(affiches)}
          >
            Exporter la liste
          </Button>
          <Button
            icon={ICONES.imprimer}
            onClick={() => setFenetre({ genre: 'registre' })}
          >
            Registre
          </Button>
          <Button
            icon={ICONES.imprimer}
            onClick={() => setFenetre({ genre: 'recapitulatif' })}
          >
            Récapitulatif
          </Button>
          <Button
            icon={ICONES.emettre}
            onClick={() => setFenetre({ genre: 'recusPeriode' })}
          >
            Reçus annuels
          </Button>
          <Button
            icon={ICONES.envoyer}
            onClick={() => setFenetre({ genre: 'envoiRecus' })}
          >
            Envoyer les reçus
          </Button>
          <Button
            type="primary"
            icon={ICONES.ajouter}
            onClick={() => setFenetre({ genre: 'saisie' })}
          >
            Nouveau don
          </Button>
        </Flex>
      </Flex>
      <Flex gap={16} wrap style={{ marginBlock: 16 }}>
        <Select
          allowClear
          aria-label="Année du don"
          placeholder="Toutes les années"
          style={{ width: 180 }}
          options={annees.map((a) => ({ value: a, label: String(a) }))}
          value={annee}
          onChange={setAnnee}
        />
        <Select
          allowClear
          aria-label="Reçu fiscal"
          placeholder="Avec ou sans reçu"
          style={{ width: 180 }}
          options={[
            { value: 'sans', label: 'Sans reçu' },
            { value: 'avec', label: 'Reçu délivré' },
          ]}
          value={etatRecu}
          onChange={setEtatRecu}
        />
        <Input.Search
          allowClear
          aria-label="Rechercher un don"
          placeholder="Nom, prénom ou numéro"
          maxLength={100}
          style={{ width: 260 }}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
        />
      </Flex>
      {recus && recus.Manques.length > 0 && (
        <Alert
          type="info"
          showIcon
          title="Reçus fiscaux pas encore possibles"
          description={`À compléter dans Paramètres, Reçus fiscaux : ${recus.Manques.join(', ')}.`}
          style={{ marginBottom: 16 }}
        />
      )}
      {recus?.Veille.Changements.map((c) => (
        <Alert
          key={c}
          type="warning"
          showIcon
          title={c}
          style={{ marginBottom: 16 }}
        />
      ))}
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      {nonEnvoyes > 0 && (
        <Alert
          type="warning"
          showIcon
          role="status"
          title={
            nonEnvoyes > 1
              ? `${nonEnvoyes} reçus fiscaux pas encore envoyés par e-mail`
              : '1 reçu fiscal pas encore envoyé par e-mail'
          }
          description="Reçus des 12 derniers mois dont le donateur a une adresse e-mail."
          action={
            <Button
              size="small"
              icon={ICONES.envoyer}
              onClick={() => setFenetre({ genre: 'envoiRecus' })}
            >
              Envoyer les reçus
            </Button>
          }
          style={{ marginBottom: 16 }}
        />
      )}
      <Flex gap={48} wrap role="group" aria-label="Totaux de la liste">
        {(
          [
            ['Dons', String(comptes.length)],
            ['Total', formaterEuros(total(comptes))],
            [
              'Dont en argent',
              formaterEuros(
                total(comptes.filter((d) => d.Nature === 'numeraire')),
              ),
            ],
          ] as const
        ).map(([titre, valeur]) => (
          <Statistic
            key={titre}
            title={titre}
            value={valeur}
            styles={{ content: { fontSize: 20 } }}
          />
        ))}
      </Flex>
      <Table<Don>
        rowKey="PK_UUID"
        loading={chargement}
        dataSource={affiches}
        style={{ marginTop: 16 }}
        // Sur téléphone, le tableau défile dans son cadre au lieu d'élargir la page
        scroll={{ x: 'max-content' }}
        pagination={{
          defaultPageSize: 50,
          showTotal: (nb) => `${nb} don${nb > 1 ? 's' : ''}`,
        }}
        locale={{
          emptyText:
            recherche || annee || etatRecu
              ? 'Aucun résultat pour ces critères'
              : 'Aucun don enregistré',
        }}
        columns={[
          {
            title: 'N°',
            dataIndex: 'ID_Don',
            width: 80,
            sorter: trierPar<Don>((l) => l.ID_Don),
          },
          ...ecran.colonnes,
          {
            title: 'Actions',
            align: 'right',
            width: 190,
            render: (_, d) => (
              <>
                <Button
                  type="link"
                  size="small"
                  icon={d.Annule || d.Recu ? ICONES.afficher : ICONES.modifier}
                  onClick={() => setFenetre({ genre: 'saisie', don: d })}
                >
                  {d.Annule || d.Recu ? 'Voir' : 'Modifier'}
                </Button>
                {d.Recu && (
                  <BoutonEnvoi
                    genre="dons"
                    id={d.PK_UUID}
                    titre={`Reçu fiscal ${d.Recu.Numero}`}
                    dansListe
                  />
                )}
                {!d.Annule &&
                  !d.Recu &&
                  (d.Mouvement?.Verifie ? (
                    <Button
                      type="link"
                      size="small"
                      icon={ICONES.inverser}
                      onClick={() =>
                        setFenetre({ genre: 'annulation', don: d })
                      }
                    >
                      Annuler
                    </Button>
                  ) : (
                    <Button
                      type="link"
                      size="small"
                      danger
                      icon={ICONES.supprimer}
                      onClick={() => setFenetre({ genre: 'retrait', don: d })}
                    >
                      Retirer
                    </Button>
                  ))}
              </>
            ),
          },
        ]}
      />
      {fenetre?.genre === 'registre' && (
        <Registre annee={annee} surFermeture={fermer} />
      )}
      {fenetre?.genre === 'recapitulatif' && (
        <Recapitulatif surFermeture={fermer} />
      )}
      {fenetre?.genre === 'graphique' && <Graphique surFermeture={fermer} />}
      {fenetre?.genre === 'envoiRecus' && (
        <EnvoiRecus
          surFermeture={() => {
            fermer();
            recharger();
          }}
        />
      )}
      {fenetre?.genre === 'recusPeriode' && (
        <RecusPeriode
          annee={annee}
          surFermeture={fermer}
          surDelivrance={recharger}
        />
      )}
      {fenetre?.genre === 'saisie' && (
        <FenetreDon
          don={fenetre.don}
          surFermeture={fermer}
          surEnregistrement={recharger}
        />
      )}
      {fenetre?.genre === 'recu' && (
        <FenetreRecu
          don={fenetre.don}
          surFermeture={fermer}
          surDelivrance={recharger}
        />
      )}
      {fenetre?.genre === 'annulationRecu' && fenetre.don.Recu && (
        <FenetreSaisie<{ Motif: string }>
          titre="Annuler ce reçu fiscal ?"
          action={{
            texte: 'Annuler le reçu',
            icone: ICONES.annuler,
            danger: true,
          }}
          valeurs={{}}
          surFermeture={fermer}
          enregistrer={async (motif) => {
            await appeler(
              'POST',
              `/dons/${fenetre.don.PK_UUID}/recu/annulation`,
              motif,
            );
            message.success('Reçu annulé');
            recharger();
          }}
        >
          <p>
            Reçu n° <strong>{fenetre.don.Recu.Numero}</strong> du{' '}
            {dateFr(fenetre.don.Recu.DateEmission)}, don n° {fenetre.don.ID_Don}{' '}
            de {nomDonateur(fenetre.don)}.
          </p>
          <Alert
            type="warning"
            showIcon
            title="Le reçu ne vaudra plus. Son PDF et son numéro restent, marqués « annulé »."
            description="Prévenir le donateur : il ne doit pas utiliser ce reçu. Le don, et les autres dons d'un reçu annuel, redeviennent modifiables ; un nouveau reçu aura un nouveau numéro."
            style={{ marginBottom: 16 }}
          />
          <Motif />
        </FenetreSaisie>
      )}
      {fenetre?.genre === 'retrait' && (
        <FenetreSaisie<{ Motif: string }>
          titre="Retirer ce don ?"
          action={{ texte: 'Retirer', icone: ICONES.supprimer, danger: true }}
          valeurs={{}}
          surFermeture={fermer}
          enregistrer={async (motif) => {
            await appeler(
              'POST',
              `/dons/${fenetre.don.PK_UUID}/retrait`,
              motif,
            );
            message.success('Don retiré');
            recharger();
          }}
        >
          <p>
            Don n° {fenetre.don.ID_Don} de {nomDonateur(fenetre.don)} :{' '}
            <strong>{formaterEuros(fenetre.don.Montant)}</strong>. Son mouvement
            de caisse est retiré aussi ; son numéro ne sera pas réutilisé.
          </p>
          <Motif />
        </FenetreSaisie>
      )}
      {fenetre?.genre === 'annulation' && (
        <FenetreSaisie<{ Motif: string }>
          titre="Annuler ce don ?"
          action={{ texte: 'Annuler le don', icone: ICONES.inverser }}
          valeurs={{}}
          surFermeture={fermer}
          enregistrer={async (motif) => {
            await appeler(
              'POST',
              `/dons/${fenetre.don.PK_UUID}/annulation`,
              motif,
            );
            message.success('Don annulé');
            recharger();
          }}
        >
          <p>
            Don n° {fenetre.don.ID_Don} de {nomDonateur(fenetre.don)} :{' '}
            <strong>{formaterEuros(fenetre.don.Montant)}</strong>.
          </p>
          <Alert
            type="warning"
            showIcon
            title="Son mouvement de caisse est vérifié : un mouvement inverse, daté d'aujourd'hui et vérifié aussitôt, le compense. Sans retour possible."
            style={{ marginBottom: 16 }}
          />
          <Form.Item
            name="Motif"
            label="Motif"
            extra="Écrit dans la description du mouvement inverse."
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Le motif est obligatoire',
              },
            ]}
          >
            <Input autoFocus maxLength={100} placeholder="Chèque refusé…" />
          </Form.Item>
        </FenetreSaisie>
      )}
      {ecran.fenetre}
    </Card>
  );
}

/** Exporte la liste affichée, toutes pages comprises (Export_Don dans 4D). */
function exporter(dons: Don[]): void {
  telechargerCsv(
    'Dons',
    [
      'N°',
      'Date',
      'Civilité',
      'Nom ou dénomination',
      'Prénom',
      'Entreprise',
      'Forme juridique',
      'SIREN',
      'Adresse',
      "Complément d'adresse",
      'Code postal',
      'Ville',
      'Pays',
      'E-mail',
      'Montant',
      'Nature',
      'Forme',
      'Détail',
      'Paiement',
      'N° de chèque',
      'Imputation',
      'Caisse vérifiée',
      'Annulé',
      'Reçu fiscal',
    ],
    dons.map((d) => [
      d.ID_Don,
      dateFr(d.DateDuDon),
      d.Civilite,
      d.Nom,
      d.Prenom,
      d.Entreprise,
      d.FormeJuridique,
      d.SIREN,
      d.Adresse1,
      d.Adresse2,
      d.CP,
      d.Ville,
      d.Pays,
      d.Email,
      enEuros(d.Montant),
      libelleNature(d.Nature),
      libelleForme(d.Forme),
      d.Detail,
      d.TypePaiement,
      d.NumeroCheque,
      d.Mouvement?.CodeImputation ?? '',
      !!d.Mouvement?.Verifie,
      d.Annule,
      d.Recu?.Numero ?? '',
    ]),
  );
}
