import { Alert, Form, InputNumber } from 'antd';
import { relireDelai } from '../inactivite';
import { Formulaire } from './Formulaire';

interface Saisie {
  Minutes: number;
}

export function Securite() {
  return (
    <Formulaire<Saisie>
      chemin="/parametres/inactivite"
      surEnregistrement={relireDelai}
    >
      {() => (
        <>
          <Form.Item
            name="Minutes"
            label="Déconnexion automatique après une période d'inactivité"
            extra="0 : jamais de déconnexion automatique. S'applique à tous les utilisateurs."
            rules={[
              { required: true, message: 'Indiquez un nombre de minutes' },
            ]}
          >
            <InputNumber
              min={0}
              max={1440}
              precision={0}
              suffix="minutes"
              style={{ width: 180 }}
            />
          </Form.Item>
          <Form.Item noStyle dependencies={['Minutes']}>
            {({ getFieldValue }) =>
              getFieldValue('Minutes') === 0 && (
                <Alert
                  type="warning"
                  showIcon
                  title="Un poste laissé sans surveillance donnera accès aux données des membres."
                  style={{ marginBottom: 16 }}
                />
              )
            }
          </Form.Item>
        </>
      )}
    </Formulaire>
  );
}
