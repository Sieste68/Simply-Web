import { Flex, Form, Input } from 'antd';
import { ChampsMotDePasse } from './ChampsMotDePasse';

export interface SaisieUtilisateur {
  Initiales: string;
  Nom: string;
  Prenom: string;
  Email: string;
  MotDePasse: string;
  Confirmation: string;
  /** Création par un administrateur seulement ; le premier utilisateur l'est toujours. */
  Administrateur?: boolean;
  /** Droit de corriger la caisse ; donné par un administrateur seulement. */
  Corrections?: boolean;
}

/** Zones de création d'un utilisateur, le premier comme les suivants. */
export function ChampsUtilisateur() {
  return (
    <>
      <Form.Item
        name="Initiales"
        label="Initiales"
        extra="Elles servent à se connecter et ne pourront plus être modifiées."
        rules={[
          {
            required: true,
            whitespace: true,
            message: 'Les initiales sont obligatoires',
          },
        ]}
      >
        <Input maxLength={5} autoFocus autoComplete="username" />
      </Form.Item>
      <ChampsIdentite />
      <ChampsMotDePasse />
    </>
  );
}

/** Zones modifiables après la création. */
export function ChampsIdentite() {
  return (
    <>
      <Flex gap={16}>
        <Form.Item
          name="Nom"
          label="Nom"
          style={{ flex: 1 }}
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Le nom est obligatoire',
            },
          ]}
        >
          <Input maxLength={50} autoComplete="family-name" />
        </Form.Item>
        <Form.Item
          name="Prenom"
          label="Prénom"
          style={{ flex: 1 }}
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Le prénom est obligatoire',
            },
          ]}
        >
          <Input maxLength={25} autoComplete="given-name" />
        </Form.Item>
      </Flex>
      <Form.Item
        name="Email"
        label="Adresse e-mail"
        extra="Elle sert à recevoir un code en cas de mot de passe oublié."
        rules={[
          { required: true, message: "L'adresse e-mail est obligatoire" },
          { type: 'email', message: "L'adresse e-mail n'est pas valide" },
        ]}
      >
        <Input autoComplete="email" />
      </Form.Item>
    </>
  );
}
