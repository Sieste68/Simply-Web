/** Variables fixées à la construction de l'interface (Dockerfile). */
interface ImportMetaEnv {
  /** Version de l'image ; absente hors de Docker. */
  readonly VITE_VERSION?: string;
}
