import {
  Alert,
  Button,
  App,
  Card,
  Dropdown,
  Flex,
  Input,
  Select,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { ICONES } from '../icones';
import { appeler, messageErreur } from '../api';
import type { MembreListe } from '../types';
import { dateFr } from '../dates';
import { FenetreMembre } from '../membre/FenetreMembre';
import { Graphique } from '../membre/Graphique';
import { ImportMembres } from '../membre/ImportMembres';
import { BandeauAnniversaires } from '../membre/Anniversaires';
import { FenetreGroupes, type Groupe } from '../membre/Groupes';
import { FenetrePublipostage } from '../membre/Publipostage';
import {
  ChoixColonnes,
  useColonnesEcran,
  type ColonneEcran,
} from '../ChoixColonnes';
import { FenetreEtiquettes } from '../membre/Etiquettes';
import {
  COLONNES_DEFAUT,
  COLONNES_DEFAUT_PROSPECTS,
  COLONNES_MEMBRES,
  colonnesPour,
  populationDuFiltre,
  exporterColonnes,
  exporterMembres,
  imprimerAnnuaire,
  imprimerListe,
  lireDetails,
  texteImpayes,
} from '../membre/sortiesMembres';
import { trierPar } from '../tri';
import { BarreFiltres } from '../BarreFiltres';

/** Filtres de l'écran principal de 4D, plus les payeurs d'une facture non soldée. */
const FILTRES = [
  { value: 'tous', label: 'Tous' },
  { value: 'membres', label: 'Membres' },
  { value: 'entreprises', label: 'Prospects' },
  { value: 'anciens', label: 'Anciens membres' },
  {
    value: 'inactifs',
    label: 'Cohérence',
    title: 'Membres inactifs sans date de sortie',
  },
  {
    value: 'impayes',
    label: 'Factures non payées',
    title: 'Membres qui reçoivent au moins une facture émise non soldée',
  },
];

/** Colonne de texte triable. */
const texte = (
  cle: string,
  titre: string,
  valeur: (l: MembreListe) => string | null | undefined,
): ColonneEcran<MembreListe> => ({
  cle,
  titre,
  colonne: { sorter: trierPar(valeur), render: (_, m) => valeur(m) },
});

/** Colonne de date (AAAA-MM-JJ), affichée en JJ/MM/AAAA, triée dans l'ordre chronologique. */
const date = (
  cle: string,
  titre: string,
  valeur: (l: MembreListe) => string | null,
): ColonneEcran<MembreListe> => ({
  cle,
  titre,
  colonne: {
    sorter: trierPar(valeur),
    render: (_, m) => {
      const v = valeur(m);
      return v && dateFr(v);
    },
  },
});

/** Colonne oui / non : « Oui » ou rien ; le tri met les « Oui » en premier. */
const oui = (
  cle: string,
  titre: string,
  valeur: (l: MembreListe) => boolean,
): ColonneEcran<MembreListe> => ({
  cle,
  titre,
  colonne: {
    sorter: trierPar<MembreListe>((l) => (valeur(l) ? 0 : 1)),
    align: 'center',
    render: (_, m) => (valeur(m) ? 'Oui' : ''),
  },
});

/** Colonnes de l'écran au choix de l'utilisateur ; le nom est toujours affiché, en premier. */
const COLONNES_ECRAN: ColonneEcran<MembreListe>[] = [
  texte('NomFamille', 'Nom de famille', (l) => l.Nom),
  texte('Prenom', 'Prénom', (l) => l.Prenom),
  texte('Entreprise', 'Entreprise', (l) => l.Entreprise),
  texte('Civilite', 'Civilité', (l) =>
    l.Entreprise && !l.Prenom ? '' : l.Civilite ? 'Monsieur' : 'Madame',
  ),
  {
    cle: 'Etat',
    titre: 'État',
    colonne: {
      sorter: trierPar<MembreListe>((l) =>
        l.EstUnProspect
          ? 'Prospect'
          : l.DateSortie
            ? 'Sorti'
            : l.Actif
              ? 'Actif'
              : 'Inactif',
      ),
      width: 220,
      render: (_, m) => (
        <>
          {m.EstUnProspect && <Tag color="blue">Prospect</Tag>}
          {m.DateSortie ? (
            <Tag>Sorti le {dateFr(m.DateSortie)}</Tag>
          ) : (
            <Tag color={m.Actif ? 'green' : 'orange'}>
              {m.Actif ? 'Actif' : 'Inactif'}
            </Tag>
          )}
        </>
      ),
    },
  },
  date('Naissance', 'Date de naissance', (l) => l.DatedeNaissance),
  date('Inscription', "Date d'inscription", (l) => l.DateInscription),
  date('Sortie', 'Date de sortie', (l) => l.DateSortie),
  {
    cle: 'Adresse',
    titre: 'Adresse',
    colonne: {
      // Adresse complète, plus lisible ; le tri se fait sur la ville seule (demande du 02/01/2027)
      sorter: trierPar<MembreListe>((l) => l.Adresse?.Ville),
      render: (_, m) =>
        [
          m.Adresse?.Adresse1,
          m.Adresse?.Adresse2,
          [m.Adresse?.CP, m.Adresse?.Ville].filter(Boolean).join(' '),
        ]
          .filter(Boolean)
          .map((ligne, i) => <div key={i}>{ligne}</div>),
    },
  },
  texte('CP', 'Code postal', (l) => l.Adresse?.CP),
  {
    cle: 'Contacts',
    titre: 'Téléphone / e-mail',
    colonne: {
      sorter: trierPar<MembreListe>((l) => l.Contacts[0]),
      render: (_, m) => (
        <Typography.Text type={m.ContactsDe ? 'secondary' : undefined}>
          {m.Contacts.map((contact) => (
            <div key={contact}>{contact}</div>
          ))}
          {m.ContactsDe && <div>(contact de {m.ContactsDe})</div>}
        </Typography.Text>
      ),
    },
  },
  {
    cle: 'Telephone',
    titre: 'Téléphone',
    colonne: {
      sorter: trierPar<MembreListe>((l) => l.Telephone),
      render: (_, m) => (
        <Typography.Text type={m.ContactsDe ? 'secondary' : undefined}>
          {m.Telephone}
        </Typography.Text>
      ),
    },
  },
  {
    cle: 'Email',
    titre: 'E-mail',
    colonne: {
      sorter: trierPar<MembreListe>((l) => l.Email),
      render: (_, m) => (
        <Typography.Text type={m.ContactsDe ? 'secondary' : undefined}>
          {m.Email}
        </Typography.Text>
      ),
    },
  },
  {
    cle: 'Ville',
    titre: 'Ville',
    colonne: {
      sorter: trierPar<MembreListe>((l) => l.Ville),
      dataIndex: 'Ville',
    },
  },
  texte('Pays', 'Pays', (l) => l.Adresse?.Pays),
  texte('Licence', 'Licence', (l) => l.Licence),
  oui('CM', 'Certificat médical', (l) => l.CM),
  oui('Assurance', 'Assurance', (l) => l.Assurance),
  oui('DroitImage', "Droit à l'image", (l) => l.DroitImage),
  {
    cle: 'Rattachement',
    titre: 'Rattachement',
    colonne: {
      sorter: trierPar<MembreListe>((l) => l.AssocieA ?? l.FactureA),
      render: (_, m) => (
        <>
          {m.AssocieA && <div>Associé à : {m.AssocieA}</div>}
          {m.FactureA && (
            <div>
              {m.EstUnProspect ? 'Payeur' : 'Facturation'} : {m.FactureA}
            </div>
          )}
        </>
      ),
    },
  },
  texte('FactureA', 'Facturation à', (l) => l.FactureA),
  texte('AssocieA', 'Associé à', (l) => l.AssocieA),
  {
    cle: 'Groupes',
    titre: 'Groupes',
    colonne: {
      sorter: trierPar<MembreListe>((l) => l.Groupes.join(', ')),
      render: (_, m) =>
        m.Groupes.map((g) => (
          <Tag key={g} style={{ marginBottom: 2 }}>
            {g}
          </Tag>
        )),
    },
  },
  {
    cle: 'Impayes',
    titre: 'Factures non payées',
    colonne: {
      sorter: trierPar<MembreListe>((l) => l.Impayes?.Reste),
      // Les plus gros restes à payer en tête dès le premier clic
      sortDirections: ['descend', 'ascend'],
      render: (_, m) =>
        m.Impayes && (
          <Typography.Text type="danger">
            {texteImpayes(m.Impayes)}
          </Typography.Text>
        ),
    },
  },
  texte('TypeProspect', 'Type de prospect', (l) => l.TypeProspect),
  texte('SIREN', 'SIREN', (l) => l.SIREN),
  texte('SIRET', 'SIRET', (l) => l.SIRET),
  texte('NumTVA', 'N° de TVA', (l) => l.NumTVA),
];

/** Colonnes de l'écran tant que l'utilisateur n'a rien choisi. */
const ECRAN_DEFAUT = ['Etat', 'Contacts', 'Ville', 'Rattachement'];
/** Colonnes de l'onglet Prospects tant que l'utilisateur n'a rien choisi. */
const ECRAN_DEFAUT_PROSPECTS = [
  'Etat',
  'TypeProspect',
  'Contacts',
  'Ville',
  'Rattachement',
];

export function ListeMembres() {
  const [filtre, setFiltre] = useState('membres');
  const [saisie, setSaisie] = useState('');
  const [recherche, setRecherche] = useState('');
  const [version, setVersion] = useState(0);
  const [membres, setMembres] = useState<MembreListe[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string>();
  /** Identifiant du membre ouvert, ou « nouveau ». */
  const [ouvert, setOuvert] = useState<string>();
  const [graphique, setGraphique] = useState(false);
  const [importer, setImporter] = useState(false);
  const [sortie, setSortie] = useState(false);
  const [groupe, setGroupe] = useState<string>();
  const [groupes, setGroupes] = useState<Groupe[]>([]);
  const [fenetreGroupes, setFenetreGroupes] = useState(false);
  const [publipostage, setPublipostage] = useState(false);
  const [choixColonnes, setChoixColonnes] = useState(false);
  const [etiquettes, setEtiquettes] = useState(false);
  // Colonnes et choix propres aux prospects ; membres seuls : sans les colonnes des prospects ; listes mêlées : toutes
  const population = populationDuFiltre(filtre);
  const ecranMembres = useColonnesEcran(
    'ecranMembres',
    colonnesPour(COLONNES_ECRAN, population === 'membres' ? 'membres' : 'tous'),
    ECRAN_DEFAUT,
  );
  const ecranProspects = useColonnesEcran(
    'ecranProspects',
    colonnesPour(COLONNES_ECRAN, 'prospects'),
    ECRAN_DEFAUT_PROSPECTS,
  );
  const ecran = population === 'prospects' ? ecranProspects : ecranMembres;
  const nomListe = population === 'prospects' ? 'prospects' : 'membres';
  const { message } = App.useApp();

  /** Filtre, recherche et groupe de la liste affichée, tels que le serveur les attend. */
  const selection: Record<string, string> = {
    filtre,
    recherche,
    ...(groupe && { groupe }),
  };
  const nomGroupe = groupes.find((g) => g.PK_UUID === groupe)?.Nom;
  /** Liste affichée, en clair (titres des impressions, destinataires). */
  const description = [
    FILTRES.find((f) => f.value === filtre)?.label ?? '',
    nomGroupe && `groupe « ${nomGroupe} »`,
    recherche && `recherche « ${recherche} »`,
  ]
    .filter(Boolean)
    .join(', ');

  const chargerGroupes = () =>
    appeler<Groupe[]>('GET', '/groupes')
      .then((lus) => {
        setGroupes(lus);
        // Groupe supprimé entre-temps : filtre retiré
        setGroupe((g) =>
          g && lus.some((x) => x.PK_UUID === g) ? g : undefined,
        );
      })
      .catch(() => undefined);

  useEffect(() => {
    void chargerGroupes();
  }, []);

  /** Impression ou export de la liste affichée (filtre et recherche), toutes pages. */
  const sortir = async (
    action: 'liste' | 'annuaire' | 'export',
    colonnes?: string[],
  ) => {
    setSortie(true);
    try {
      const details = await lireDetails(selection);
      if (!details.length) {
        message.info('Aucune fiche dans cette liste');
        return;
      }
      const titre = `${action === 'annuaire' ? 'Annuaire' : 'Liste'} des ${nomListe} : ${description}`;
      if (action === 'export')
        colonnes
          ? exporterColonnes(details, colonnes)
          : exporterMembres(details);
      else if (action === 'liste')
        await imprimerListe(
          details,
          titre,
          colonnes ??
            (population === 'prospects'
              ? COLONNES_DEFAUT_PROSPECTS
              : COLONNES_DEFAUT),
        );
      else await imprimerAnnuaire(details, titre);
    } catch (e) {
      message.error(messageErreur(e));
    } finally {
      setSortie(false);
    }
  };

  // Recherche lancée après une courte pause dans la frappe
  useEffect(() => {
    const minuterie = window.setTimeout(() => setRecherche(saisie.trim()), 250);
    return () => window.clearTimeout(minuterie);
  }, [saisie]);

  useEffect(() => {
    const annulation = new AbortController();
    const requete = new URLSearchParams({
      filtre,
      recherche,
      ...(groupe && { groupe }),
    });
    setChargement(true);

    appeler<MembreListe[]>(
      'GET',
      `/membres?${requete}`,
      undefined,
      annulation.signal,
    )
      .then((lignes) => {
        setMembres(lignes);
        setErreur(undefined);
        setChargement(false);
      })
      .catch((e: unknown) => {
        // Demande remplacée par une plus récente : rien à afficher
        if (annulation.signal.aborted) return;
        setMembres([]);
        setErreur(messageErreur(e));
        setChargement(false);
      });

    return () => annulation.abort();
  }, [filtre, recherche, groupe, version]);

  return (
    <Card>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Typography.Title level={1} style={{ fontSize: 24, margin: 0 }}>
          Membres
        </Typography.Title>
        <Flex gap={8} wrap>
          {ecran.bouton}
          <Button icon={ICONES.graphique} onClick={() => setGraphique(true)}>
            Graphique
          </Button>
          <Button icon={ICONES.membres} onClick={() => setFenetreGroupes(true)}>
            Groupes
          </Button>
          <Button
            icon={ICONES.messagerie}
            disabled={!membres.length}
            onClick={() => setPublipostage(true)}
          >
            E-mail
          </Button>
          <Dropdown
            trigger={['click']}
            menu={{
              items: [
                { key: 'liste', label: `Liste des ${nomListe}` },
                { key: 'colonnes', label: 'Liste avec colonnes au choix…' },
                { key: 'annuaire', label: 'Annuaire avec photos' },
                { key: 'etiquettes', label: "Étiquettes d'adresses…" },
              ],
              onClick: ({ key }) =>
                key === 'colonnes'
                  ? setChoixColonnes(true)
                  : key === 'etiquettes'
                    ? setEtiquettes(true)
                    : void sortir(key as 'liste' | 'annuaire'),
            }}
          >
            <Button icon={ICONES.imprimer} loading={sortie}>
              Imprimer
            </Button>
          </Dropdown>
          <Button
            icon={ICONES.exporter}
            disabled={sortie}
            onClick={() => void sortir('export')}
          >
            Exporter
          </Button>
          <Button icon={ICONES.importer} onClick={() => setImporter(true)}>
            Importer
          </Button>
          <Button
            type="primary"
            icon={ICONES.ajouter}
            onClick={() => setOuvert('nouveau')}
          >
            Nouvelle fiche
          </Button>
        </Flex>
      </Flex>
      <div style={{ marginTop: 16 }}>
        <BandeauAnniversaires version={version} surOuverture={setOuvert} />
      </div>
      <Flex gap={16} wrap style={{ marginBottom: 16 }}>
        <BarreFiltres options={FILTRES} value={filtre} onChange={setFiltre} />
        <Input.Search
          allowClear
          aria-label="Rechercher un membre"
          placeholder="Nom, prénom ou entreprise"
          maxLength={100}
          style={{ width: 280 }}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
        />
        {groupes.length > 0 && (
          <Select
            allowClear
            aria-label="Groupe"
            placeholder="Tous les groupes"
            style={{ width: 220 }}
            value={groupe}
            onChange={setGroupe}
            options={groupes.map((g) => ({
              value: g.PK_UUID,
              label: `${g.Nom} (${g.NbMembres})`,
            }))}
          />
        )}
      </Flex>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginBottom: 16 }}
        />
      )}
      <Table<MembreListe>
        rowKey="PK_UUID"
        size="middle"
        loading={chargement}
        onRow={(m) => ({
          onClick: () => setOuvert(m.PK_UUID),
          style: { cursor: 'pointer' },
        })}
        dataSource={membres}
        scroll={{ x: 'max-content' }}
        pagination={{
          defaultPageSize: 50,
          showTotal: (total) => `${total} fiche${total > 1 ? 's' : ''}`,
        }}
        locale={{
          emptyText: recherche
            ? 'Aucun résultat pour cette recherche'
            : 'Aucune fiche dans cette liste',
        }}
        columns={[
          {
            title: 'Nom',
            sorter: trierPar<MembreListe>((l) => l.NomComplet),
            // Le clic est traité par la ligne ; le bouton sert au clavier
            render: (_, m) => (
              <Button type="link" style={{ padding: 0, height: 'auto' }}>
                {m.NomComplet}
              </Button>
            ),
          },
          ...ecran.colonnes,
        ]}
      />
      {graphique && <Graphique surFermeture={() => setGraphique(false)} />}
      {fenetreGroupes && (
        <FenetreGroupes
          liste={membres}
          surFermeture={() => {
            setFenetreGroupes(false);
            void chargerGroupes();
            setVersion((v) => v + 1);
          }}
        />
      )}
      {choixColonnes && (
        <ChoixColonnes
          liste={nomListe}
          catalogue={colonnesPour(COLONNES_MEMBRES, population)}
          defaut={
            population === 'prospects'
              ? COLONNES_DEFAUT_PROSPECTS
              : COLONNES_DEFAUT
          }
          surFermeture={() => setChoixColonnes(false)}
          surImprimer={(cles) => sortir('liste', cles)}
          surExporter={(cles) => sortir('export', cles)}
        />
      )}
      {ecran.fenetre}
      {etiquettes && (
        <FenetreEtiquettes
          selection={selection}
          description={description}
          surFermeture={() => setEtiquettes(false)}
        />
      )}
      {publipostage && (
        <FenetrePublipostage
          selection={selection}
          description={description}
          groupes={groupes}
          surFermeture={() => setPublipostage(false)}
        />
      )}
      {importer && (
        <ImportMembres
          surFermeture={() => setImporter(false)}
          surImport={() => setVersion((v) => v + 1)}
        />
      )}
      {ouvert && (
        <FenetreMembre
          key={ouvert}
          id={ouvert === 'nouveau' ? undefined : ouvert}
          prospect={ouvert === 'nouveau' && filtre === 'entreprises'}
          surFermeture={() => setOuvert(undefined)}
          surChangement={() => setVersion((v) => v + 1)}
          surCreation={(membre) => {
            setSaisie('');
            // La nouvelle fiche doit être visible dans la liste affichée
            setFiltre(
              membre.EstUnProspect
                ? 'entreprises'
                : membre.DateSortie
                  ? 'anciens'
                  : 'membres',
            );
            setVersion((v) => v + 1);
            setOuvert(membre.PK_UUID);
          }}
        />
      )}
    </Card>
  );
}
