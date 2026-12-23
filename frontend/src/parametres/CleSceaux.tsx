import { Alert, App, Button, Flex, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { appeler, messageErreur } from '../api';
import { useAdministrateur } from '../connecte';
import { dateFr } from '../dates';
import { ICONES } from '../icones';

interface EtatCleSceaux {
  Active: boolean;
  Date: string | null;
  Par: string;
  Probleme: string;
}

/**
 * Clé des sceaux : créée une seule fois, tirée au hasard et gardée chiffrée dans la base.
 * Jamais affichée ni remplacée.
 */
export function CleSceaux() {
  const { message, modal } = App.useApp();
  const administrateur = useAdministrateur();
  const [etat, setEtat] = useState<EtatCleSceaux>();
  const [erreur, setErreur] = useState<string>();

  const lire = async () => {
    try {
      setEtat(await appeler<EtatCleSceaux>('GET', '/parametres/cle-sceaux'));
    } catch (e) {
      setErreur(messageErreur(e));
    }
  };

  useEffect(() => {
    void lire();
  }, []);

  const activer = () =>
    modal.confirm({
      title: 'Créer la clé des sceaux ?',
      content:
        "Elle ne pourra être ni affichée, ni remplacée, ni retirée. Elle est chiffrée avec la clé de chiffrement de l'installation (CLE_CHIFFREMENT) : gardez une copie de celle-ci, et sauvegardez la base, sans quoi les sceaux faits avec la clé ne pourront plus être contrôlés.",
      okText: 'Créer la clé',
      okButtonProps: { icon: ICONES.securite },
      onOk: async () => {
        try {
          setEtat(
            await appeler<EtatCleSceaux>('POST', '/parametres/cle-sceaux'),
          );
          message.success('Clé des sceaux créée');
        } catch (e) {
          message.error(messageErreur(e));
        }
      },
    });

  return (
    <Flex vertical gap={16} align="start">
      <Typography.Title level={2} style={{ fontSize: 18, margin: 0 }}>
        Clé des sceaux
      </Typography.Title>
      <Typography.Paragraph style={{ margin: 0 }}>
        Sans clé, le calcul d'un sceau est connu : quelqu'un qui accède à la
        base peut modifier une pièce et refaire son sceau. Avec la clé, tirée au
        hasard et connue du seul logiciel, il ne le peut plus. Les pièces déjà
        scellées gardent leur sceau ; les suivantes sont scellées avec la clé.
      </Typography.Paragraph>
      {erreur && <Alert type="error" showIcon title={erreur} />}
      {etat?.Probleme && (
        <Alert
          type="error"
          showIcon
          title={etat.Probleme}
          description="Aucune facture, vérification de caisse ou reçu fiscal ne peut être scellé tant que ce n'est pas réglé. Restaurez la sauvegarde de la base, ou remettez la bonne valeur de CLE_CHIFFREMENT."
        />
      )}
      {etat?.Active && !etat.Probleme && (
        <Alert
          type="success"
          showIcon
          title={`Clé en service depuis le ${dateFr(etat.Date)}${etat.Par ? `, créée par ${etat.Par}` : ''}`}
        />
      )}
      {etat && !etat.Active && !etat.Probleme && administrateur && (
        <Button type="primary" icon={ICONES.securite} onClick={activer}>
          Créer la clé des sceaux
        </Button>
      )}
      {etat && !etat.Active && !etat.Probleme && !administrateur && (
        <Typography.Text type="secondary">
          Seul un administrateur peut créer la clé des sceaux.
        </Typography.Text>
      )}
    </Flex>
  );
}
