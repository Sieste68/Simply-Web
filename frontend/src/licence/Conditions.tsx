import { Alert, Button, Modal, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { ICONES } from '../icones';

export interface SectionConditions {
  Titre: string;
  Paragraphes: string[];
}

export interface Conditions {
  Version: string;
  Sections: SectionConditions[];
}

interface Acceptation {
  Version: string;
  Le: string;
  Par: string;
}

/** Texte des conditions d'utilisation (lu sans être connecté). */
export function useConditions(): { conditions?: Conditions; erreur?: string } {
  const [conditions, setConditions] = useState<Conditions>();
  const [erreur, setErreur] = useState<string>();

  useEffect(() => {
    appeler<Conditions>('GET', '/conditions-utilisation')
      .then(setConditions)
      .catch((e: unknown) => setErreur(messageErreur(e)));
  }, []);

  return { conditions, erreur };
}

export function TexteConditions({ conditions }: { conditions: Conditions }) {
  return (
    <>
      {conditions.Sections.map((section) => (
        <section key={section.Titre}>
          <Typography.Title level={3} style={{ fontSize: 15, marginTop: 12 }}>
            {section.Titre}
          </Typography.Title>
          {section.Paragraphes.map((paragraphe) => (
            <Typography.Paragraph key={paragraphe} style={{ marginBottom: 8 }}>
              {paragraphe}
            </Typography.Paragraph>
          ))}
        </section>
      ))}
    </>
  );
}

/** Bouton qui affiche les conditions et leur acceptation (Paramètres, Version). */
export function BoutonConditions() {
  const [ouverte, setOuverte] = useState(false);
  const { conditions, erreur } = useConditions();
  const [acceptation, setAcceptation] = useState<Acceptation | null>();

  useEffect(() => {
    if (!ouverte) return;
    appeler<Acceptation | null>('GET', '/conditions-utilisation/acceptation')
      .then(setAcceptation)
      .catch(() => setAcceptation(null));
  }, [ouverte]);

  return (
    <>
      <Button icon={ICONES.afficher} onClick={() => setOuverte(true)}>
        Conditions d’utilisation
      </Button>
      <Modal
        open={ouverte}
        title="Conditions d’utilisation"
        onCancel={() => setOuverte(false)}
        footer={
          <Button type="primary" onClick={() => setOuverte(false)}>
            Fermer
          </Button>
        }
        width={720}
      >
        {erreur && <Alert type="error" showIcon title={erreur} />}
        {acceptation && (
          <Alert
            type="info"
            showIcon
            title={`Acceptées par ${acceptation.Par} le ${new Date(
              acceptation.Le,
            ).toLocaleString('fr-FR', {
              dateStyle: 'long',
              timeStyle: 'short',
            })} (version du ${acceptation.Version.split('-').reverse().join('/')}).`}
          />
        )}
        {acceptation &&
          conditions &&
          acceptation.Version !== conditions.Version && (
            <Alert
              type="warning"
              showIcon
              style={{ marginTop: 8 }}
              title="Le texte a changé depuis son acceptation."
            />
          )}
        {conditions && <TexteConditions conditions={conditions} />}
      </Modal>
    </>
  );
}
