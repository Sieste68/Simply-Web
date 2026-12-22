import { Alert, AutoComplete, Button, Form, Input } from 'antd';
import { useEffect, useState } from 'react';
import { appeler } from '../api';
import { ChampDate } from '../dates';
import { ICONES } from '../icones';
import { ChampsAdresse } from '../membre/ChampsAdresse';
import { FenetreSaisie } from '../membre/FenetreSaisie';
import type { FicheMembre } from '../types';
import type { Declaration, FicheMandat, Personne } from './types';

const VIDE: Declaration = {
  Prenoms: '',
  Profession: '',
  Nationalite: '',
  Adresse1: '',
  Adresse2: '',
  CP: '',
  Ville: '',
  Pays: '',
  DateNaissance: '',
  LieuNaissance: '',
};

/** Saisie : la date vide vaut null dans le champ date. */
type Saisie = Omit<Declaration, 'DateNaissance'> & {
  DateNaissance: string | null;
};

/**
 * Informations à déclarer pour une personne du mandat (décision B : gardées dans la ligne du mandat).
 * Première saisie : domicile et date de naissance proposés depuis la fiche du membre.
 */
export function FenetreDeclaration({
  mandat,
  personne,
  surFermeture,
  surEnregistrement,
}: {
  mandat: string;
  personne: Personne;
  surFermeture: () => void;
  surEnregistrement: (fiche: FicheMandat) => void;
}) {
  const [droitLocal, setDroitLocal] = useState<boolean>();
  const depart = personne.Declaration ?? { ...VIDE, Prenoms: personne.Prenom };

  useEffect(() => {
    appeler<{ DroitLocal: boolean }>('GET', '/parametres/association')
      .then((a) => setDroitLocal(a.DroitLocal))
      .catch(() => setDroitLocal(false));
  }, []);

  return (
    <FenetreSaisie<Saisie>
      titre={`À déclarer : ${personne.Prenom} ${personne.Nom}`}
      largeur={640}
      valeurs={{ ...depart, DateNaissance: depart.DateNaissance || null }}
      enregistrer={async (saisie) =>
        surEnregistrement(
          await appeler<FicheMandat>(
            'PUT',
            `/bureau/${mandat}/personnes/${personne.PK_UUID}/declaration`,
            {
              ...VIDE,
              ...saisie,
              DateNaissance: saisie.DateNaissance ?? '',
            },
          ),
        )
      }
      surFermeture={surFermeture}
    >
      {droitLocal !== undefined && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          title={
            droitLocal
              ? 'Association de droit local (Alsace-Moselle) : prénoms, nationalité, domicile, date et lieu de naissance.'
              : 'Loi 1901 : prénoms, profession, nationalité et domicile.'
          }
          description="Le nom et la fonction viennent du mandat. Ces informations ne servent qu'à la déclaration ; elles sont effacées si le membre est supprimé."
        />
      )}
      {!personne.Declaration &&
        personne.MembreUUID &&
        !personne.MembreSupprime && (
          <Proposition membre={personne.MembreUUID} />
        )}
      <Form.Item
        name="Prenoms"
        label="Prénoms"
        extra="Tous les prénoms, dans l'ordre de l'état civil."
      >
        <Input maxLength={255} />
      </Form.Item>
      <Form.Item name="Profession" label="Profession">
        <Input maxLength={150} />
      </Form.Item>
      <Form.Item name="Nationalite" label="Nationalité">
        <AutoComplete maxLength={100} options={[{ value: 'Française' }]} />
      </Form.Item>
      <ChampsAdresse adresse={depart} roles={false} />
      <ChampDate name="DateNaissance" label="Date de naissance" />
      <Form.Item name="LieuNaissance" label="Lieu de naissance">
        <Input maxLength={150} placeholder="Ville (département ou pays)" />
      </Form.Item>
    </FenetreSaisie>
  );
}

/** Domicile (adresse de courrier) et date de naissance repris de la fiche du membre, sans rien écraser. */
function Proposition({ membre }: { membre: string }) {
  const form = Form.useFormInstance<Saisie>();
  const [fiche, setFiche] = useState<FicheMembre>();

  useEffect(() => {
    appeler<FicheMembre>('GET', `/membres/${membre}`)
      .then(setFiche)
      .catch(() => undefined); // Saisie à la main toujours possible
  }, [membre]);

  const adresse =
    fiche?.Adresses.find((a) => a.DefautCourrier) ?? fiche?.Adresses[0];

  if (!fiche || (!adresse && !fiche.DatedeNaissance)) return null;

  return (
    <Button
      icon={ICONES.adresse}
      style={{ marginBottom: 16 }}
      onClick={() =>
        form.setFieldsValue({
          ...(adresse && {
            Adresse1: adresse.Adresse1,
            Adresse2: adresse.Adresse2,
            CP: adresse.CP,
            Ville: adresse.Ville,
            Pays: adresse.Pays,
          }),
          ...(fiche.DatedeNaissance && {
            DateNaissance: fiche.DatedeNaissance,
          }),
        })
      }
    >
      Reprendre le domicile et la naissance de la fiche membre
    </Button>
  );
}
