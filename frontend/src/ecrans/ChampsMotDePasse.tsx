import { Form, Input } from 'antd';

/** Longueur minimale : même règle que le serveur (`defautMotDePasse`, utilisateurs.regles.ts). */
const LONGUEUR = 12;

/** Ce qui manque au mot de passe, ou null s'il convient (même texte que le serveur). */
export function defautMotDePasse(motDePasse: string): string | null {
  const manques: string[] = [];
  if ((motDePasse.match(/./gsu) ?? []).length < LONGUEUR) {
    manques.push(`au moins ${LONGUEUR} caractères`);
  }
  if (!/\p{Lu}/u.test(motDePasse)) manques.push('une majuscule');
  if (!/\p{Ll}/u.test(motDePasse)) manques.push('une minuscule');
  if (!/\p{N}/u.test(motDePasse)) manques.push('un chiffre');
  if (!/[^\p{L}\p{N}]/u.test(motDePasse)) {
    manques.push('un caractère spécial');
  }
  if (!manques.length) return null;

  const fin = manques.pop();
  const liste = manques.length ? `${manques.join(', ')} et ${fin}` : fin;
  return `Le mot de passe doit contenir ${liste}`;
}

/** Nouveau mot de passe et sa confirmation. */
export function ChampsMotDePasse() {
  return (
    <>
      <Form.Item
        name="MotDePasse"
        label="Mot de passe"
        extra={`${LONGUEUR} caractères au moins, avec une majuscule, une minuscule, un chiffre et un caractère spécial (! ? - _ @ espace…).`}
        rules={[
          { required: true, message: 'Le mot de passe est obligatoire' },
          {
            validator: (_, valeur?: string) => {
              const defaut = valeur ? defautMotDePasse(valeur) : null;
              return defaut
                ? Promise.reject(new Error(defaut))
                : Promise.resolve();
            },
          },
        ]}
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
