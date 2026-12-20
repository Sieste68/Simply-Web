import { Alert, App, Col, Form, Input, Radio, Row, Select } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { Formulaire } from './Formulaire';

interface Saisie {
  Banque: string;
  IBAN: string;
  BIC: string;
  MoyenPaiement: string;
  Penalite: string;
  Assureur: string;
  PoliceAssurance: string;
  ExonerationTVA: string;
}

/** Codes des virements : l'IBAN sera exigé à l'émission d'une facture. */
const VIREMENTS = ['30', '58'];

export function Facturation() {
  const { message } = App.useApp();
  const [moyens, setMoyens] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    appeler<{ Code: string; Libelle: string }[]>(
      'GET',
      '/parametres/moyens-paiement',
    )
      .then((liste) =>
        setMoyens(
          liste.map(({ Code, Libelle }) => ({ value: Code, label: Libelle })),
        ),
      )
      .catch((e: unknown) => message.error(messageErreur(e)));
  }, [message]);

  return (
    <Formulaire<Saisie>
      chemin="/parametres/facturation"
      lire={(reponse) => {
        const fiche = reponse as Saisie;
        return { ...fiche, IBAN: fiche.IBAN.replace(/(.{4})(?=.)/g, '$1 ') };
      }}
    >
      {() => (
        <>
          <Form.Item name="ExonerationTVA" label="TVA">
            <Radio.Group
              orientation="vertical"
              options={[
                { value: 'aucune', label: 'Association soumise à la TVA' },
                {
                  value: '293B',
                  label: 'Franchise en base (article 293 B du CGI)',
                },
                {
                  value: '261',
                  label: 'Exonération (article 261, 7-1°-a du CGI)',
                },
              ]}
            />
          </Form.Item>
          <Form.Item name="MoyenPaiement" label="Moyen de paiement habituel">
            <Select options={moyens} />
          </Form.Item>
          <Form.Item name="Banque" label="Banque">
            <Input maxLength={255} />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={16}>
              <Form.Item name="IBAN" label="IBAN">
                <Input maxLength={50} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="BIC" label="BIC">
                <Input maxLength={20} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item noStyle dependencies={['MoyenPaiement', 'IBAN']}>
            {({ getFieldValue }) =>
              VIREMENTS.includes(getFieldValue('MoyenPaiement') as string) &&
              !(getFieldValue('IBAN') as string)?.trim() && (
                <Alert
                  type="warning"
                  showIcon
                  title="Avec un virement, l'IBAN sera obligatoire pour émettre une facture."
                  style={{ marginBottom: 16 }}
                />
              )
            }
          </Form.Item>
          <Form.Item
            name="Penalite"
            label="Pénalités de retard"
            extra="Laissez vide pour imprimer le texte légal par défaut."
          >
            <Input.TextArea
              autoSize={{ minRows: 2, maxRows: 8 }}
              maxLength={2000}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="Assureur" label="Assureur et n° de police">
                <Input maxLength={255} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="PoliceAssurance"
                label="Couverture de l'assurance"
              >
                <Input maxLength={255} />
              </Form.Item>
            </Col>
          </Row>
        </>
      )}
    </Formulaire>
  );
}
