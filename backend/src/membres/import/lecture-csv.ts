/** Séparateurs reconnus, dans l'ordre de préférence en cas d'égalité. */
const SEPARATEURS = [';', '\t', ','] as const;

export interface FichierCsv {
  Titres: string[];
  /** Lignes de données ; Numero = rang de la ligne dans le tableur (titres = 1). */
  Lignes: { Numero: number; Valeurs: string[] }[];
  Encodage: 'UTF-8' | 'Windows-1252';
  Separateur: string;
}

/**
 * Texte du fichier : UTF-8 (avec ou sans BOM) s'il est valide,
 * sinon Windows-1252, encodage des tableurs sous Windows (ISO-8859-15 dans 4D).
 */
export function decoder(contenu: Buffer): {
  texte: string;
  encodage: FichierCsv['Encodage'];
} {
  try {
    const texte = new TextDecoder('utf-8', { fatal: true }).decode(contenu);
    return { texte: texte.replace(/^\uFEFF/, ''), encodage: 'UTF-8' };
  } catch {
    return {
      texte: new TextDecoder('windows-1252').decode(contenu),
      encodage: 'Windows-1252',
    };
  }
}

/** Le séparateur le plus présent dans la ligne des titres, hors guillemets. */
function separateur(texte: string): string {
  const compte = new Map<string, number>(SEPARATEURS.map((s) => [s, 0]));
  let entreGuillemets = false;

  for (const car of texte) {
    if (car === '"') {
      entreGuillemets = !entreGuillemets;
    } else if (!entreGuillemets && (car === '\n' || car === '\r')) {
      break;
    } else if (!entreGuillemets && compte.has(car)) {
      compte.set(car, (compte.get(car) ?? 0) + 1);
    }
  }

  return SEPARATEURS.reduce((meilleur, s) =>
    (compte.get(s) ?? 0) > (compte.get(meilleur) ?? 0) ? s : meilleur,
  );
}

/**
 * Lit un CSV (RFC 4180) : champs entre guillemets, guillemets doublés,
 * retours à la ligne dans un champ, fins de ligne Windows, Mac ou Unix.
 * Les lignes entièrement vides sont ignorées.
 */
export function lireCsv(contenu: Buffer): FichierCsv {
  const { texte, encodage } = decoder(contenu);
  const sep = separateur(texte);
  const lignes: { Numero: number; Valeurs: string[] }[] = [];
  let valeurs: string[] = [];
  let champ = '';
  let entreGuillemets = false;
  let numero = 1;
  let debut = 1;

  const finChamp = () => {
    valeurs.push(champ);
    champ = '';
  };
  const finLigne = () => {
    finChamp();

    if (valeurs.some((v) => v.trim() !== '')) {
      lignes.push({ Numero: debut, Valeurs: valeurs });
    }

    valeurs = [];
  };

  for (let i = 0; i < texte.length; i++) {
    const car = texte[i];

    if (entreGuillemets) {
      if (car === '"' && texte[i + 1] === '"') {
        champ += '"';
        i++;
      } else if (car === '"') {
        entreGuillemets = false;
      } else {
        if (car === '\n' || (car === '\r' && texte[i + 1] !== '\n')) {
          numero++;
        }
        champ += car;
      }
    } else if (car === '"' && champ.trim() === '') {
      champ = '';
      entreGuillemets = true;
    } else if (car === sep) {
      finChamp();
    } else if (car === '\r' || car === '\n') {
      if (car === '\r' && texte[i + 1] === '\n') {
        i++;
      }
      finLigne();
      numero++;
      debut = numero;
    } else {
      champ += car;
    }
  }

  if (champ !== '' || valeurs.length > 0) {
    finLigne();
  }

  const [titres, ...donnees] = lignes;
  return {
    Titres: titres?.Valeurs.map((t) => t.trim()) ?? [],
    Lignes: donnees,
    Encodage: encodage,
    Separateur: sep,
  };
}
