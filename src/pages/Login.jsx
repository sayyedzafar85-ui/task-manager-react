import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { Alert, Button, Divider, Flex, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { DEMO_ACCOUNTS } from '../utils/constants';

const { Text } = Typography;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setError('');
    try {
      await login(values);
      navigate(location.state?.from ?? '/projects', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your projects and tasks">
      {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 20 }} />}

      <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark={false} size="large">
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="you@company.com" autoComplete="email" />
        </Form.Item>
        <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please enter your password' }]}>
          <Input.Password prefix={<LockOutlined />} placeholder="Password" autoComplete="current-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={submitting}>
          Sign in
        </Button>
      </Form>

      <Divider plain>
        <Text type="secondary" style={{ fontSize: 13 }}>
          Demo accounts
        </Text>
      </Divider>
      <Flex gap={8}>
        <Button block onClick={() => form.setFieldsValue(DEMO_ACCOUNTS.admin)}>
          Admin
        </Button>
        <Button block onClick={() => form.setFieldsValue(DEMO_ACCOUNTS.user)}>
          User
        </Button>
      </Flex>

      <div style={{ marginTop: 24, textAlign: 'center' }}>
        <Text type="secondary">Don&apos;t have an account? </Text>
        <Link to="/register">Create one</Link>
      </div>
    </AuthLayout>
  );
}
