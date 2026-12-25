import { Col, Collapse, Form, Input, Row } from 'antd';

/** Code service et n° d'engagement d'un organisme public (Chorus Pro), sur une facture ou un devis ; repliés s'ils sont vides. */
export function AcheteurPublic({
  renseigne,
  devis,
}: {
  renseigne: boolean;
  /** Devis : repris par la facture à l'acceptation. */
  devis?: boolean;
}) {
  return (
    <Collapse
      size="small"
      style={{ marginBottom: 16 }}
      defaultActiveKey={renseigne ? ['public'] : []}
      items={[
        {
          key: 'public',
          label: 'Organisme public (Chorus Pro)',
          forceRender: true,
          children: (
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="CodeService"
                  label="Code service"
                  extra={
                    devis
                      ? "Donné par l'organisme, s'il l'exige ; repris par la facture."
                      : "Donné par l'organisme, s'il l'exige."
                  }
                  style={{ marginBottom: 0 }}
                >
                  <Input maxLength={100} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="NumeroEngagement"
                  label="Numéro d'engagement"
                  extra="Ou numéro du bon de commande."
                  style={{ marginBottom: 0 }}
                >
                  <Input maxLength={50} />
                </Form.Item>
              </Col>
            </Row>
          ),
        },
      ]}
    />
  );
}
