import {
  Alert,
  App,
  Button,
  Col,
  Form,
  Input,
  Radio,
  Row,
  Typography,
} from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';
import { Formulaire } from './Formulaire';

/** Norme de l'API entre un logiciel et une plateforme agréée. */
const NORME = {
  titre: 'AFNOR XP Z12-013',
  lien: 'https://www.boutique.afnor.org/fr-fr/norme/xp-z12013/api-pour-interfacer-les-systemes-dinformations-des-entreprises-avec-les-pla/fa302089/609109',
};
const SPECIFICATIONS = 'https://www.impots.gouv.fr/specifications-externes-b2b';

interface Reglages {
  Nom: string;
  AdresseApi: string;
  AdresseJeton: string;
  IdentifiantClient: string;
  Mode: 'essai' | 'production';
  SecretDefini: boolean;
}

/** Secret n'est jamais renvoyé par le serveur : vide = inchangé. */
type Saisie = Reglages & { Secret: string };

const httpsOuVide = {
  pattern: /^(https:\/\/\S+)?$/,
  message: "L'adresse doit commencer par https://",
};

/** Réglages de la plateforme agréée de facturation électronique (raccordement à venir). */
export function Plateforme() {
  return (
    <Formulaire<Saisie>
      chemin="/parametres/plateforme"
      lire={(reponse) => ({ ...(reponse as Reglages), Secret: '' })}
      preparer={({ Secret, ...reste }) => ({
        ...reste,
        Nom: reste.Nom ?? '',
        AdresseApi: reste.AdresseApi ?? '',
        AdresseJeton: reste.AdresseJeton ?? '',
        IdentifiantClient: reste.IdentifiantClient ?? '',
        ...(Secret ? { Secret } : {}),
      })}
    >
      {({ enregistre, modifie }) => (
        <>
          <Alert
            type="info"
            showIcon
            title="Plateforme agréée de facturation électronique"
            description={
              <>
                <Typography.Paragraph style={{ marginBottom: 8 }}>
                  Une association soumise à la TVA devra émettre ses factures
                  par une plateforme agréée par l'administration. Ces réglages
                  préparent ce raccordement : l'envoi des factures à la
                  plateforme n'est pas encore fait par Simply Asso Web.
                </Typography.Paragraph>
                <Typography.Paragraph style={{ marginBottom: 0 }}>
                  Norme utilisée pour se raccorder à la plateforme :{' '}
                  <Typography.Link
                    href={NORME.lien}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {NORME.titre}
                  </Typography.Link>{' '}
                  (API pour interfacer les systèmes d'information des
                  entreprises avec les plateformes agréées). Voir aussi les{' '}
                  <Typography.Link
                    href={SPECIFICATIONS}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    spécifications de l'administration
                  </Typography.Link>
                  . Les adresses, l'identifiant client et le secret sont donnés
                  par la plateforme choisie.
                </Typography.Paragraph>
              </>
            }
            style={{ marginBottom: 16 }}
          />
          {/* Identifiant propre : « Nom » est déjà celui du nom de l'association, dans un autre onglet de la page */}
          <Form.Item
            name="Nom"
            label="Nom de la plateforme"
            htmlFor="plateforme-nom"
          >
            <Input id="plateforme-nom" maxLength={100} />
          </Form.Item>
          <Form.Item name="Mode" label="Mode">
            <Radio.Group
              options={[
                {
                  value: 'essai',
                  label: 'Essai (bac à sable de la plateforme)',
                },
                { value: 'production', label: 'Production' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="AdresseApi"
            label="Adresse de l'API"
            rules={[httpsOuVide]}
          >
            <Input maxLength={500} placeholder="https://" />
          </Form.Item>
          <Form.Item
            name="AdresseJeton"
            label="Adresse du jeton d'accès (OAuth 2)"
            rules={[httpsOuVide]}
          >
            <Input maxLength={500} placeholder="https://" />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="IdentifiantClient" label="Identifiant client">
                <Input maxLength={255} autoComplete="off" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="Secret"
                label="Secret client"
                extra="Gardé chiffré, jamais réaffiché."
              >
                <Input.Password
                  maxLength={1024}
                  autoComplete="new-password"
                  placeholder={
                    enregistre.SecretDefini
                      ? 'Enregistré : laisser vide pour le garder'
                      : undefined
                  }
                />
              </Form.Item>
            </Col>
          </Row>
          <Essai
            possible={
              !modifie &&
              enregistre.AdresseJeton !== '' &&
              enregistre.IdentifiantClient !== '' &&
              enregistre.SecretDefini
            }
          />
        </>
      )}
    </Formulaire>
  );
}

function Essai({ possible }: { possible: boolean }) {
  const { message } = App.useApp();
  const [essai, setEssai] = useState(false);
  const [erreur, setErreur] = useState<string>();

  const tester = async () => {
    setEssai(true);
    setErreur(undefined);

    try {
      await appeler<{ ExpireDans: number | null }>(
        'POST',
        '/parametres/plateforme/test',
      );
      message.success('Connexion réussie : la plateforme a délivré un jeton');
    } catch (e) {
      setErreur(messageErreur(e));
    }

    setEssai(false);
  };

  return (
    <Form.Item
      extra={
        possible
          ? "Demande seulement un jeton d'accès à la plateforme : aucune facture n'est envoyée."
          : "Enregistrez d'abord l'adresse du jeton, l'identifiant client et le secret."
      }
    >
      <Button
        icon={ICONES.connexion}
        disabled={!possible || undefined}
        loading={essai}
        onClick={tester}
      >
        Tester la connexion
      </Button>
      {erreur && (
        <Alert
          type="error"
          showIcon
          title={erreur}
          style={{ marginTop: 12, whiteSpace: 'pre-line' }}
        />
      )}
    </Form.Item>
  );
}
