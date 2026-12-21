import { Card, Flex, Typography } from 'antd';
import type { ReactNode } from 'react';

/** Page centrée commune à la connexion et à la création du premier utilisateur. */
export function PageAccueil({
  titre,
  children,
}: {
  titre: string;
  children: ReactNode;
}) {
  return (
    <Flex
      component="main"
      align="center"
      justify="center"
      style={{ minHeight: '100vh', padding: 16, background: '#f5f5f5' }}
    >
      <Card style={{ width: 420, maxWidth: '100%' }}>
        <Typography.Text type="secondary">Simply Asso Web</Typography.Text>
        <Typography.Title level={1} style={{ fontSize: 24, marginTop: 4 }}>
          {titre}
        </Typography.Title>
        {children}
      </Card>
    </Flex>
  );
}
