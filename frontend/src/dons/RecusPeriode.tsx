import {
  Alert,
  App,
  Button,
  DatePicker,
  Flex,
  Modal,
  Table,
  Tag,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { appeler, messageErreur } from '../api';
import { dateFr } from '../dates';
import { ICONES } from '../icones';
import { formaterEuros } from '../montants';
import type { GroupeRecu } from '../types';
import { useListe } from '../useListe';

/** Résultat d'une série d'émissions : numéros délivrés et refus. */
interface Bilan {
  Delivres: string[];
  Refus: string[];
}

const cle = (g: GroupeRecu) => g.Dons[0].PK_UUID;

/**
 * Reçu annuel ou par période (décision E) : un reçu par donateur pour ses dons sans reçu.
 * Année civile par défaut ; une autre période sert surtout aux entreprises.
 */
export function RecusPeriode({
  annee,
  surFermeture,
  surDelivrance,
}: {
  annee?: number;
  surFermeture: () => void;
  surDelivrance: () => void;
}) {
  const { message, modal } = App.useApp();
  const an = annee ?? dayjs().year();
  const [periode, setPeriode] = useState({
    du: `${an}-01-01`,
    au: `${an}-12-31`,
  });
  const [choix, setChoix] = useState<string[]>([]);
  const [envoi, setEnvoi] = useState(false);
  const [bilan, setBilan] = useState<Bilan>();
  const { lignes, chargement, erreur, recharger } = useListe<GroupeRecu>(
    '/dons/recus-periode',
    periode,
  );
  const prets = lignes.filter((g) => !g.Probleme);
  const choisis = prets.filter((g) => choix.includes(cle(g)));

  /** Une émission à la fois : chaque reçu est indépendant, un refus n'arrête pas les autres. */
  const delivrer = async () => {
    setEnvoi(true);
    const resultat: Bilan = { Delivres: [], Refus: [] };

    for (const g of choisis) {
      try {
        const { Numero } = await appeler<{ Numero: string }>(
          'POST',
          '/dons/recus-periode',
          { Dons: g.Dons.map((d) => d.PK_UUID) },
        );
        resultat.Delivres.push(Numero);
      } catch (e) {
        resultat.Refus.push(`${g.Donateur} : ${messageErreur(e)}`);
      }
    }

    setEnvoi(false);
    setBilan(resultat);
    setChoix([]);
    recharger();
    surDelivrance();

    if (resultat.Delivres.length) {
      message.success(
        resultat.Delivres.length > 1
          ? `${resultat.Delivres.length} reçus délivrés`
          : `Reçu n° ${resultat.Delivres[0]} délivré`,
      );
    }
  };

  const confirmer = () =>
    modal.confirm({
      title:
        choisis.length > 1
          ? `Délivrer ${choisis.length} reçus fiscaux ?`
          : 'Délivrer ce reçu fiscal ?',
      content:
        "Chaque reçu est numéroté, daté d'aujourd'hui et scellé : il ne se modifie plus. Une erreur se corrige en l'annulant, puis en délivrant un nouveau reçu.",
      okText: 'Délivrer',
      cancelText: 'Retour',
      onOk: delivrer,
    });

  return (
    <Modal
      open
      width={960}
      title="Reçus fiscaux annuels ou par période"
      footer={null}
      onCancel={envoi ? undefined : surFermeture}
      closable={!envoi}
      mask={{ closable: false }}
    >
      <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
        Un reçu par donateur pour tous ses dons de la période qui n'ont pas
        encore de reçu. Les dons sont réunis par membre, sinon par nom, prénom
        et code postal (dénomination et SIREN pour une entreprise).
      </Typography.Paragraph>
      <Flex justify="space-between" align="center" gap={8} wrap>
        <DatePicker.RangePicker
          aria-label="Période des dons"
          allowClear={false}
          format={['DD/MM/YYYY', 'DDMMYYYY', 'D/M/YYYY']}
          style={{ width: 260 }}
          value={[dayjs(periode.du), dayjs(periode.au)]}
          presets={[
            {
              label: 'Cette année',
              value: [dayjs().startOf('year'), dayjs().endOf('year')],
            },
            {
              label: "L'année dernière",
              value: [
                dayjs().subtract(1, 'year').startOf('year'),
                dayjs().subtract(1, 'year').endOf('year'),
              ],
            },
          ]}
          onChange={(dates) => {
            if (dates?.[0] && dates[1]) {
              setChoix([]);
              setBilan(undefined);
              setPeriode({
                du: dates[0].format('YYYY-MM-DD'),
                au: dates[1].format('YYYY-MM-DD'),
              });
            }
          }}
        />
        <Flex gap={8} wrap>
          <Button
            disabled={!prets.length || envoi}
            onClick={() =>
              setChoix(choisis.length === prets.length ? [] : prets.map(cle))
            }
          >
            {choisis.length === prets.length && prets.length
              ? 'Tout décocher'
              : 'Tout cocher'}
          </Button>
          <Button
            type="primary"
            icon={ICONES.emettre}
            disabled={!choisis.length}
            loading={envoi}
            onClick={confirmer}
          >
            {choisis.length > 1
              ? `Délivrer ${choisis.length} reçus`
              : 'Délivrer le reçu'}
          </Button>
        </Flex>
      </Flex>
      <Alert
        type="info"
        showIcon
        title="Particuliers : dons d'une même année civile. Entreprises : la période ne doit pas être à cheval sur deux exercices de l'entreprise."
        style={{ marginBlock: 16 }}
      />
      {bilan && bilan.Refus.length > 0 && (
        <Alert
          type="error"
          showIcon
          title={`${bilan.Refus.length} reçu${bilan.Refus.length > 1 ? 's' : ''} non délivré${bilan.Refus.length > 1 ? 's' : ''}`}
          description={
            <ul style={{ margin: 0, paddingInlineStart: 18 }}>
              {bilan.Refus.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          }
          style={{ marginBottom: 16 }}
        />
      )}
      {erreur ? (
        <Alert type="error" showIcon title={erreur} />
      ) : (
        <Table<GroupeRecu>
          rowKey={cle}
          size="small"
          loading={chargement}
          dataSource={lignes}
          pagination={{
            defaultPageSize: 20,
            showTotal: (nb) => `${nb} donateur${nb > 1 ? 's' : ''}`,
          }}
          rowSelection={{
            selectedRowKeys: choix,
            onChange: (cles) => setChoix(cles.map(String)),
            getCheckboxProps: (g) => ({
              disabled: !!g.Probleme || envoi,
              'aria-label': `Choisir ${g.Donateur}`,
            }),
          }}
          locale={{ emptyText: 'Aucun don sans reçu pendant cette période' }}
          columns={[
            {
              title: 'Donateur',
              render: (_, g) => (
                <>
                  <div>
                    {g.Donateur}
                    {g.Entreprise && (
                      <Tag style={{ marginInlineStart: 8 }}>Entreprise</Tag>
                    )}
                    {g.MembreUUID && (
                      <Tag color="blue" style={{ marginInlineStart: 8 }}>
                        Membre
                      </Tag>
                    )}
                  </div>
                  <Typography.Text type="secondary">
                    {[g.CP, g.Ville].filter(Boolean).join(' ')}
                  </Typography.Text>
                </>
              ),
            },
            {
              title: 'Dons',
              width: 230,
              render: (_, g) => (
                <>
                  <div>
                    {g.Dons.length} don{g.Dons.length > 1 ? 's' : ''}
                  </div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {g.Dons.length > 1
                      ? `du ${dateFr(g.Dons[0].DateDuDon)} au ${dateFr(g.Dons[g.Dons.length - 1].DateDuDon)}`
                      : `n° ${g.Dons[0].ID_Don} du ${dateFr(g.Dons[0].DateDuDon)}`}
                  </Typography.Text>
                </>
              ),
            },
            {
              title: 'Total',
              align: 'right',
              width: 110,
              render: (_, g) => formaterEuros(g.Montant),
            },
            {
              title: 'État',
              width: 230,
              render: (_, g) =>
                g.Probleme ? (
                  <Typography.Text type="danger" style={{ fontSize: 12 }}>
                    {g.Probleme}
                  </Typography.Text>
                ) : (
                  <Tag color="green">Prêt</Tag>
                ),
            },
            {
              title: 'Aperçu',
              width: 100,
              render: (_, g) => (
                <Button
                  type="link"
                  size="small"
                  icon={ICONES.afficher}
                  href={`/api/dons/recus-periode/apercu?dons=${g.Dons.map((d) => d.PK_UUID).join(',')}`}
                  target="_blank"
                  style={{ paddingInline: 0 }}
                >
                  Spécimen
                </Button>
              ),
            },
          ]}
        />
      )}
      <Alert
        type="warning"
        showIcon
        title="Délivrer un reçu à tort expose l'association à l'amende de l'article 1740 A du code général des impôts."
        style={{ marginTop: 16 }}
      />
    </Modal>
  );
}
