/** Même comparaison que le serveur : ni la casse ni les accents ne comptent. */
export const cleCode = (code: string) =>
  code
    .trim()
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase();
