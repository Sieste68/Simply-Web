import {
  Alert,
  App,
  Button,
  Checkbox,
  Descriptions,
  Flex,
  Form,
  Input,
  Modal,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { useAdministrateur } from '../connecte';
import { CaseCopieAssociation, copieDeDepart } from '../CopieAssociation';
import { ICONES } from '../icones';
import { echapper, imprimerHtml } from '../impression';
import {
  dateLongue,
  libelleIdentifiant,
  signalerLicenceModifiee,
  type Commande,
  type EtatLicence,
} from '../licence/licence';

const LIBELLES: Record<EtatLicence['Statut'], string> = {
  essai: "Version d'évaluation",
  licencie: 'Licence en règle',
  'lecture-seule': "Période d'essai terminée : lecture seule",
};

/** Bon de commande à imprimer, repris de la lettre d'achat de Simply Asso (4D). */
function imprimerBonDeCommande(commande: Commande) {
  const lignes = (liste: string[]) => liste.map(echapper).join('<br>');
  const { Association: a, Editeur: e } = commande;
  const paragraphes = commande.Texte.split('\n\n')
    .map((p) => `<p>${lignes(p.split('\n'))}</p>`)
    .join('');

  imprimerHtml(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<title>${echapper(commande.Objet)}</title>
<style>
  @page { margin: 15mm; }
  body { font-family: system-ui, sans-serif; font-size: 12pt; color: #000; line-height: 1.4; }
  .entete { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 32px; }
  .editeur { margin-top: 24mm; min-width: 75mm; }
  .date { text-align: right; margin-bottom: 24px; }
  .blanc { border-bottom: 1px solid #999; height: 8mm; }
  .signature { margin-top: 24px; margin-left: 50%; height: 30mm; }
</style></head><body>
<div class="entete">
  <div><strong>${echapper(a.Nom)}</strong><br>${lignes(a.Adresse)}${a.Email ? `<br>Courriel : ${echapper(a.Email)}` : ''}</div>
  <div class="editeur"><strong>${echapper(e.Nom)}</strong><br>${lignes(e.Adresse)}</div>
</div>
<div class="date">Le ${echapper(dateLongue(new Date().toISOString().slice(0, 10)))}</div>
<p><strong>Objet : ${echapper(commande.Objet)}</strong></p>
${paragraphes}
<p>Évolutions souhaitées :</p>
<div class="blanc"></div><div class="blanc"></div><div class="blanc"></div>
<p>Nous souhaitons être tenus informés des évolutions de Simply Asso Web par courriel : OUI – NON</p>
<p>Dans l'attente, veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>
<div class="signature">Signature</div>
</body></html>`);
}

/** Envoi de la commande par la messagerie de l'association, après relecture (administrateurs). */
function FenetreCommande({
  commande,
  ouverte,
  fermer,
}: {
  commande: Commande;
  ouverte: boolean;
  fermer: () => void;
}) {
  const { message } = App.useApp();
  const [evolutions, setEvolutions] = useState('');
  const [informee, setInformee] = useState(true);
  const [copie, setCopie] = useState(() => copieDeDepart(commande));
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string>();

  const envoyer = async () => {
    setEnvoi(true);
    setErreur(undefined);

    try {
      await appeler('POST', '/licence/commande', {
        Evolutions: evolutions,
        Informee: informee,
        CopieAssociation: copie,
      });
      message.success(`Commande envoyée à ${commande.Editeur.Email}`);
      fermer();
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEnvoi(false);
  };

  return (
    <Modal
      open={ouverte}
      title="Envoyer la commande par e-mail"
      onCancel={fermer}
      width={640}
      okText="Envoyer"
      okButtonProps={{ icon: ICONES.envoyer, loading: envoi }}
      onOk={() => void envoyer()}
    >
      <Flex vertical gap={12}>
        <Typography.Paragraph style={{ margin: 0 }}>
          Le message part de la messagerie de l’association vers{' '}
          <strong>{commande.Editeur.Email}</strong>, avec les coordonnées de
          l’association et ce texte :
        </Typography.Paragraph>
        <Typography.Paragraph
          style={{
            whiteSpace: 'pre-wrap',
            background: '#fafafa',
            padding: 12,
            margin: 0,
          }}
        >
          {commande.Texte}
        </Typography.Paragraph>
        <Form layout="vertical">
          <Form.Item
            label="Évolutions souhaitées (facultatif)"
            htmlFor="evolutions-licence"
          >
            <Input.TextArea
              id="evolutions-licence"
              rows={3}
              maxLength={4000}
              value={evolutions}
              onChange={(e) => setEvolutions(e.target.value)}
            />
          </Form.Item>
          <Checkbox
            checked={informee}
            onChange={(e) => setInformee(e.target.checked)}
          >
            Être tenus informés des évolutions de Simply Asso Web par courriel
          </Checkbox>
          <div style={{ marginTop: 8 }}>
            <CaseCopieAssociation
              email={commande.EmailAssociation}
              checked={copie}
              onChange={setCopie}
            />
          </div>
        </Form>
        {erreur && (
          <Alert
            type="error"
            showIcon
            title={erreur}
            style={{ whiteSpace: 'pre-line' }}
          />
        )}
      </Flex>
    </Modal>
  );
}

/** Onglet Paramètres, Licence : état (tous), saisie de la clé et commande (administrateurs). */
export function Licence() {
  const administrateur = useAdministrateur();
  const { message } = App.useApp();
  const [etat, setEtat] = useState<EtatLicence>();
  const [commande, setCommande] = useState<Commande>();
  const [erreur, setErreur] = useState<string>();
  const [cle, setCle] = useState('');
  const [erreurCle, setErreurCle] = useState<string>();
  const [enregistrement, setEnregistrement] = useState(false);
  const [fenetre, setFenetre] = useState(false);

  useEffect(() => {
    Promise.all([
      appeler<EtatLicence>('GET', '/licence'),
      appeler<Commande>('GET', '/licence/commande'),
    ])
      .then(([lu, bon]) => {
        setEtat(lu);
        setCommande(bon);
      })
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, []);

  const enregistrer = async () => {
    setEnregistrement(true);
    setErreurCle(undefined);

    try {
      setEtat(await appeler<EtatLicence>('PUT', '/licence', { Cle: cle }));
      setCle('');
      signalerLicenceModifiee();
      message.success('Clé de licence enregistrée');
    } catch (e) {
      setErreurCle(messageErreur(e));
    }

    setEnregistrement(false);
  };

  if (!etat || !commande) {
    return erreur ? <Alert type="error" showIcon title={erreur} /> : null;
  }

  const licence = etat.Licence;

  return (
    <Flex vertical gap={16} style={{ maxWidth: 720 }}>
      <Descriptions
        column={1}
        bordered
        size="small"
        items={[
          {
            key: 'statut',
            label: 'État',
            children: (
              <Typography.Text
                strong
                type={etat.Statut === 'lecture-seule' ? 'danger' : undefined}
              >
                {LIBELLES[etat.Statut]}
              </Typography.Text>
            ),
          },
          ...(licence
            ? [
                { key: 'nom', label: 'Accordée à', children: licence.nom },
                {
                  key: 'identifiant',
                  label: 'Identifiant',
                  children: libelleIdentifiant(licence),
                },
                {
                  key: 'numero',
                  label: 'Licence n°',
                  children: `${licence.numero}, émise le ${dateLongue(licence.emise)}`,
                },
                {
                  key: 'serie',
                  label: 'Versions couvertes',
                  children: `Série ${licence.serie}.x${licence.serie > 0 ? ' et précédentes' : ''}, sans limite de durée`,
                },
              ]
            : [
                {
                  key: 'debut',
                  label: "Début de l'essai",
                  children: dateLongue(etat.DebutEssai),
                },
                {
                  key: 'fin',
                  label: 'Lecture seule à partir du',
                  children: `${dateLongue(etat.FinEssai)}${etat.JoursRestants ? ` (encore ${etat.JoursRestants} jour${etat.JoursRestants > 1 ? 's' : ''})` : ''}`,
                },
              ]),
        ]}
      />
      {etat.Probleme && <Alert type="error" showIcon title={etat.Probleme} />}
      {etat.Ecarts.length > 0 && (
        <Alert
          type="warning"
          showIcon
          title="La licence ne correspond pas tout à fait aux Paramètres"
          description={
            <>
              {etat.Ecarts.map((ecart) => (
                <div key={ecart}>{ecart}</div>
              ))}
              <div>
                Rien n’est bloqué. Si l’association a changé de nom, demandez
                une nouvelle clé à {commande.Editeur.Email}.
              </div>
            </>
          }
        />
      )}

      <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
        Saisir une clé de licence
      </Typography.Title>
      {administrateur ? (
        <Form layout="vertical" onFinish={() => void enregistrer()}>
          <Form.Item
            label="Clé reçue de l’éditeur (commence par SAW1.)"
            extra="Copiez-collez la clé entière, telle qu’elle a été reçue."
            htmlFor="cle-licence"
          >
            <Input.TextArea
              id="cle-licence"
              rows={3}
              value={cle}
              onChange={(e) => setCle(e.target.value)}
              spellCheck={false}
              style={{ fontFamily: 'monospace' }}
            />
          </Form.Item>
          {erreurCle && (
            <Alert
              type="error"
              showIcon
              title={erreurCle}
              style={{ marginBottom: 16 }}
            />
          )}
          <Button
            type="primary"
            htmlType="submit"
            icon={ICONES.enregistrer}
            loading={enregistrement}
            disabled={!cle.trim() || undefined}
          >
            Enregistrer la clé
          </Button>
        </Form>
      ) : (
        <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
          Un administrateur saisit la clé de licence.
        </Typography.Paragraph>
      )}

      {!licence && (
        <>
          <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
            Commander une licence
          </Typography.Title>
          <Typography.Paragraph style={{ margin: 0 }}>
            Licence pour la série {commande.Serie}.x de Simply Asso Web, sans
            limite de durée :{' '}
            {commande.Editeur.Tarif.toLocaleString('fr-FR', {
              minimumFractionDigits: Number.isInteger(commande.Editeur.Tarif)
                ? 0
                : 2,
            })}{' '}
            € TTC. La clé est envoyée par {commande.Editeur.Nom} (
            {commande.Editeur.Email}) après réception du règlement.
          </Typography.Paragraph>
          {commande.Manques.length > 0 && (
            <Alert
              type="warning"
              showIcon
              title="Avant de commander, indiquez :"
              description={
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {commande.Manques.map((manque) => (
                    <li key={manque}>{manque}</li>
                  ))}
                </ul>
              }
            />
          )}
          <Flex gap={8} wrap>
            <Button
              icon={ICONES.imprimer}
              onClick={() => imprimerBonDeCommande(commande)}
            >
              Imprimer le bon de commande
            </Button>
            {administrateur && (
              <Button
                icon={ICONES.commande}
                disabled={commande.Manques.length > 0 || undefined}
                onClick={() => setFenetre(true)}
              >
                Envoyer la commande par e-mail
              </Button>
            )}
          </Flex>
          {administrateur && (
            <FenetreCommande
              commande={commande}
              ouverte={fenetre}
              fermer={() => setFenetre(false)}
            />
          )}
        </>
      )}
    </Flex>
  );
}
