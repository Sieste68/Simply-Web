import { messageDisque } from './sauvegardes.service';

describe('Message d’une erreur d’écriture', () => {
  const erreurSysteme = (code: string, path?: string) =>
    Object.assign(new Error(`${code}: brut`), { code, path });

  it('refus de droits dit en clair, avec le chemin', () => {
    const m = messageDisque(
      erreurSysteme('EACCES', '/sauvegardes/auto.sauvegarde.partiel'),
    );
    expect(m).toContain("Le dossier refuse l'écriture (droits)");
    expect(m).toContain('/sauvegardes/auto.sauvegarde.partiel');
    expect(m).toContain('preparation');
  });

  it('copie refusée : chemin de destination, pas la source', () => {
    const m = messageDisque(
      Object.assign(new Error('EACCES'), {
        code: 'EACCES',
        path: '/tmp/source',
        dest: '/sauvegardes/depot.partiel',
      }),
    );
    expect(m).toContain('/sauvegardes/depot.partiel');
    expect(m).not.toContain('/tmp/source');
  });

  it('disque plein ou en lecture seule', () => {
    expect(messageDisque(erreurSysteme('ENOSPC'))).toBe('Le disque est plein.');
    expect(messageDisque(erreurSysteme('EROFS', '/x'))).toBe(
      'Le disque est en lecture seule : /x.',
    );
  });

  it('autre erreur : message d’origine', () => {
    expect(messageDisque(new Error('autre'))).toBe('autre');
    expect(messageDisque('texte')).toBe('texte');
  });
});
