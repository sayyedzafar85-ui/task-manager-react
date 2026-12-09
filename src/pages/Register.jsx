import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { applyServerErrors, confirmPasswordRules, passwordRules } from '../utils/form';

const { Text } = Typography;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setError('');
    try {
      await register(values);
      navigate('/projects', { replace: true });
    } catch (err) {
      if (!applyServerErrors(form, err)) {
        setError(getErrorMessage(err));
      }
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="An admin will assign tasks to you">
      {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 20 }} />}

      <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark={false} size="large">
        <Form.Item label="Full name" name="name" rules={[{ required: true, message: 'Please enter your name' }]}>
          <Input prefix={<UserOutlined />} placeholder="Jane Doe" autoComplete="name" />
        </Form.Item>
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
        <Form.Item
          label="Password"
          name="password"
          extra="At least 8 characters, including letters and numbers."
          rules={passwordRules}
        >
          <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          label="Confirm password"
          name="password_confirmation"
          dependencies={['password']}
          rules={confirmPasswordRules()}
        >
          <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={submitting}>
          Create account
        </Button>
      </Form>

      <div style={{ marginTop: 24, textAlign: 'center' }}>
        <Text type="secondary">Already have an account? </Text>
        <Link to="/login">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
