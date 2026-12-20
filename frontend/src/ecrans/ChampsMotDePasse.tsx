import { Form, Input } from 'antd';

/** Nouveau mot de passe et sa confirmation. */
export function ChampsMotDePasse() {
  return (
    <>
      <Form.Item
        name="MotDePasse"
        label="Mot de passe"
        rules={[{ required: true, message: 'Le mot de passe est obligatoire' }]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="Confirmation"
        label="Confirmation du mot de passe"
        dependencies={['MotDePasse']}
        rules={[
          { required: true, message: 'Confirmez le mot de passe' },
          ({ getFieldValue }) => ({
            validator: (_, valeur) =>
              !valeur || valeur === getFieldValue('MotDePasse')
                ? Promise.resolve()
                : Promise.reject(
                    new Error('Les mots de passe sont différents'),
                  ),
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
    </>
  );
}
