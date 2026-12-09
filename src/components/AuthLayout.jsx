import { CheckOutlined } from '@ant-design/icons';
import { Card, Typography } from 'antd';

const { Title, Text } = Typography;

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark">
            <CheckOutlined />
          </span>
          <Title level={3} style={{ margin: 0 }}>
            {title}
          </Title>
          {subtitle && <Text type="secondary">{subtitle}</Text>}
        </div>
        <Card>{children}</Card>
      </div>
    </div>
  );
}
