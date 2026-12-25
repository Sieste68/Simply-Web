import { ValidateBy, type ValidationOptions } from 'class-validator';
import { defautMotDePasse } from '../utilisateurs.regles';

/** Nouveau mot de passe : longueur et composition de `defautMotDePasse`, message précis de ce qui manque. */
export function MotDePasseRobuste(options?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'motDePasseRobuste',
      validator: {
        validate: (valeur: unknown) =>
          typeof valeur === 'string' && defautMotDePasse(valeur) === null,
        defaultMessage: (args) =>
          (typeof args?.value === 'string' && defautMotDePasse(args.value)) ||
          'Le mot de passe est obligatoire',
      },
    },
    options,
  );
}
