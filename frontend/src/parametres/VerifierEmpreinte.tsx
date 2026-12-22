import { Alert, Button, Flex, Input, Typography } from 'antd';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import type { Empreinte } from '../empreinte';
import { pieceEmpreinte } from '../empreinte';
import { ICONES } from '../icones';

const SUITES = {
  factures: { nom: 'Factures', controle: 'des factures' },
  recus: { nom: 'Reçus fiscaux', controle: 'des reçus fiscaux' },
  caisse: { nom: 'Caisse', controle: 'de la caisse' },
};

const FORME = /^[0-9A-F]{4}-?[0-9A-F]{4}-?[0-9A-F]{4}$/i;

/** Retrouve la pièce d'un code de contrôle imprimé au bas d'un registre ou d'un journal. */
export function VerifierEmpreinte() {
  const [code, setCode] = useState('');
  const [resultat, setResultat] = useState<{
    code: string;
    pieces: Empreinte[];
  }>();
  const [erreur, setErreur] = useState<string>();
  const [attente, setAttente] = useState(false);

  const verifier = async () => {
    const saisi = code.trim().toUpperCase();
    setErreur(undefined);
    setResultat(undefined);

    if (!FORME.test(saisi)) {
      setErreur(
        'Code de contrôle : 12 chiffres et lettres de A à F, comme 3F9A-81C2-77D0',
      );
      return;
    }

    setAttente(true);

    try {
      setResultat({
        code: saisi,
        pieces: await appeler<Empreinte[]>(
          'GET',
          `/sceaux/empreintes/recherche?code=${encodeURIComponent(saisi)}`,
        ),
      });
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setAttente(false);
    }
  };

  return (
    <Flex vertical gap={16} align="start">
      <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
        Empreinte imprimée
      </Typography.Title>
      <Typography.Paragraph style={{ margin: 0 }}>
        La liste des factures, le registre des reçus fiscaux et le journal de
        caisse imprimés portent en bas un code de contrôle. Saisissez celui
        d'une feuille gardée : s'il est retrouvé et que le contrôle de la suite
        ne signale rien, aucune pièce jusqu'à celle indiquée sur la feuille n'a
        été modifiée depuis l'impression, même par quelqu'un qui aurait la clé
        des sceaux.
      </Typography.Paragraph>
      <Flex gap={8} wrap>
        <Input
          aria-label="Code de contrôle"
          placeholder="3F9A-81C2-77D0"
          maxLength={14}
          style={{ width: 200, fontFamily: 'monospace' }}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onPressEnter={() => void verifier()}
        />
        <Button
          type="primary"
          icon={ICONES.securite}
          loading={attente}
          onClick={() => void verifier()}
        >
          Vérifier le code
        </Button>
      </Flex>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {resultat &&
        (resultat.pieces.length === 0 ? (
          <Alert
            type="error"
            showIcon
            title={`Aucune pièce ne porte le code ${resultat.code}`}
            description="Vérifiez la saisie. Si elle est juste, la suite a été scellée de nouveau depuis l'impression : une pièce ancienne a été modifiée ou supprimée. Comparez avec la feuille et une sauvegarde."
          />
        ) : (
          resultat.pieces.map((e) => (
            <Alert
              key={e.Sceau}
              type="success"
              showIcon
              title={`${SUITES[e.Suite].nom} : code retrouvé, ${pieceEmpreinte(e)}`}
              description={`Vérifiez que la feuille indique la même pièce, puis lancez le contrôle ${SUITES[e.Suite].controle} ci-dessous : s'il ne signale rien, tout est intact jusqu'à cette pièce.`}
            />
          ))
        ))}
    </Flex>
  );
}
