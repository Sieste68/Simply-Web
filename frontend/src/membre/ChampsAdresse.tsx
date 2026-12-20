import { AutoComplete, Checkbox, Col, Form, Input, Row } from 'antd';
import { useEffect, useState } from 'react';
import type { Adresse } from '../types';
import { CartePosition } from './Carte';
import { estEnFrance, proposerAdresses, villesDuCodePostal } from './geo';
import type { Proposition } from './geo';

/** Zones d'une adresse, avec l'aide à la saisie si Internet est disponible. */
export function ChampsAdresse({
  adresse,
  association = false,
}: {
  adresse: Partial<Adresse>;
  /** Adresse de l'association : en France, sans rôle par défaut. */
  association?: boolean;
}) {
  const form = Form.useFormInstance<Adresse>();
  const Adresse1 = Form.useWatch('Adresse1', form);
  const CP = Form.useWatch('CP', form);
  const Ville = Form.useWatch('Ville', form);
  const enFrance = estEnFrance(Form.useWatch('Pays', form));
  const [recherche, setRecherche] = useState('');
  const [propositions, setPropositions] = useState<Proposition[]>([]);
  const [villes, setVilles] = useState<string[]>([]);
  const [choisie, setChoisie] = useState<Proposition>();
  const [indisponible, setIndisponible] = useState(false);

  useEffect(() => {
    setPropositions([]);
    if (!enFrance || recherche.trim().length < 5) return;
    const annulation = new AbortController();
    const minuterie = window.setTimeout(() => {
      proposerAdresses(recherche.trim(), annulation.signal)
        .then((trouvees) => {
          setPropositions(trouvees);
          setIndisponible(false);
        })
        .catch(() => {
          if (!annulation.signal.aborted) setIndisponible(true);
        });
    }, 400);
    return () => {
      window.clearTimeout(minuterie);
      annulation.abort();
    };
  }, [recherche, enFrance]);

  const cpConnu = CP === choisie?.CP || CP === adresse.CP;

  useEffect(() => {
    setVilles([]);
    if (!enFrance || cpConnu || !/^\d{5}$/.test(CP ?? '')) return;
    const annulation = new AbortController();
    villesDuCodePostal(CP, annulation.signal)
      .then((trouvees) => {
        setVilles(trouvees);
        setIndisponible(false);

        // Une seule commune : aucun choix à faire
        if (trouvees.length === 1 && !form.getFieldValue('Ville')) {
          form.setFieldsValue({ Ville: trouvees[0] });
        }
      })
      .catch(() => {
        if (!annulation.signal.aborted) setIndisponible(true);
      });
    return () => annulation.abort();
  }, [CP, cpConnu, enFrance, form]);

  // La carte disparaît dès que l'adresse choisie est retouchée
  const position =
    choisie &&
    choisie.Adresse1 === Adresse1 &&
    choisie.CP === CP &&
    choisie.Ville === Ville
      ? choisie.position
      : undefined;

  return (
    <>
      <Form.Item
        name="Adresse1"
        label="Adresse"
        extra={
          indisponible
            ? 'Aide à la saisie indisponible : complétez l’adresse à la main.'
            : enFrance &&
              'Tapez le début de l’adresse, puis choisissez une proposition.'
        }
      >
        <AutoComplete
          autoFocus={!association}
          maxLength={255}
          showSearch={{ filterOption: false, onSearch: setRecherche }}
          options={propositions.map((p) => ({ value: p.libelle }))}
          onSelect={(libelle: string) => {
            const proposition = propositions.find((p) => p.libelle === libelle);
            if (!proposition) return;
            const { Adresse1, CP, Ville } = proposition;
            setChoisie(proposition);
            setPropositions([]);
            form.setFieldsValue({ Adresse1, CP, Ville, Pays: 'France' });
          }}
        />
      </Form.Item>
      <Form.Item name="Adresse2" label="Complément d'adresse">
        <Input maxLength={255} />
      </Form.Item>
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item name="CP" label="Code postal">
            <Input maxLength={10} />
          </Form.Item>
        </Col>
        <Col span={16}>
          <Form.Item name="Ville" label="Ville">
            <AutoComplete
              maxLength={50}
              options={villes.map((value) => ({ value }))}
            />
          </Form.Item>
        </Col>
      </Row>
      {!association && (
        <>
          <Form.Item name="Pays" label="Pays">
            <Input maxLength={30} />
          </Form.Item>
          <Form.Item label="Adresse par défaut pour">
            {(['DefautCourrier', 'DefautFacturation'] as const).map((role) => (
              <Form.Item key={role} name={role} valuePropName="checked" noStyle>
                {/* Il en faut toujours une : on change en cochant une autre adresse */}
                <Checkbox
                  disabled={adresse[role]}
                  title={
                    adresse[role]
                      ? 'Pour changer, cochez cette case sur une autre adresse'
                      : undefined
                  }
                >
                  {role === 'DefautCourrier' ? 'le courrier' : 'la facturation'}
                </Checkbox>
              </Form.Item>
            ))}
          </Form.Item>
        </>
      )}
      {position && (
        <div style={{ marginBottom: 24 }}>
          <CartePosition {...position} />
        </div>
      )}
    </>
  );
}
