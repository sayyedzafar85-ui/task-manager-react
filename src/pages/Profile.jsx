import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { App, Avatar, Button, Card, Col, Flex, Form, Input, Row, Typography } from 'antd';
import { useState } from 'react';
import { profileApi } from '../api';
import { getErrorMessage } from '../api/client';
import RoleTag from '../components/RoleTag';
import { useAuth } from '../context/AuthContext';
import { applyServerErrors, confirmPasswordRules, passwordRules } from '../utils/form';
import { formatDate, initials } from '../utils/format';

const { Title, Text } = Typography;

export default function Profile() {
  const { user, isAdmin, updateUser } = useAuth();

  return (
    <>
      <div className="page-header">
        <div>
          <Title level={3}>My Profile</Title>
          <Text type="secondary">Manage your account details and password</Text>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={8}>
          <Card>
            <Flex vertical align="center" gap={6} style={{ textAlign: 'center' }}>
              <Avatar size={72} style={{ backgroundColor: '#4f46e5', fontSize: 28, marginBottom: 8 }}>
                {initials(user.name)}
              </Avatar>
              <Title level={4} style={{ margin: 0 }}>
                {user.name}
              </Title>
              <Text type="secondary">{user.email}</Text>
              <RoleTag role={user.role} />
              <Text type="secondary" style={{ fontSize: 12, marginTop: 8 }}>
                {isAdmin ? 'Administrator' : 'Team member'} since {formatDate(user.created_at)}
              </Text>
            </Flex>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Flex vertical gap={24}>
            <Card title="Account details">
              <AccountForm user={user} onSaved={updateUser} />
            </Card>
            <Card title="Change password">
              <PasswordForm />
            </Card>
          </Flex>
        </Col>
      </Row>
    </>
  );
}

function AccountForm({ user, onSaved }) {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { message } = App.useApp();

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const response = await profileApi.update(values);
      onSaved(response.data);
      message.success(response.message);
    } catch (error) {
      if (!applyServerErrors(form, error)) {
        message.error(getErrorMessage(error));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      initialValues={{ name: user.name, email: user.email }}
      onFinish={handleSubmit}
    >
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item label="Full name" name="name" rules={[{ required: true, message: 'Please enter your name' }]}>
            <Input prefix={<UserOutlined />} autoComplete="name" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input prefix={<MailOutlined />} autoComplete="email" />
          </Form.Item>
        </Col>
      </Row>
      <Button type="primary" htmlType="submit" loading={saving}>
        Save Changes
      </Button>
    </Form>
  );
}

function PasswordForm() {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { message } = App.useApp();

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const response = await profileApi.updatePassword(values);
      form.resetFields();
      message.success(response.message);
    } catch (error) {
      if (!applyServerErrors(form, error)) {
        message.error(getErrorMessage(error));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form form={form} layout="vertical" requiredMark={false} onFinish={handleSubmit}>
      <Form.Item
        label="Current password"
        name="current_password"
        rules={[{ required: true, message: 'Please enter your current password' }]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item
            label="New password"
            name="password"
            extra="At least 8 characters with letters and numbers."
            rules={passwordRules}
          >
            <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Confirm new password"
            name="password_confirmation"
            dependencies={['password']}
            rules={confirmPasswordRules()}
          >
            <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
          </Form.Item>
        </Col>
      </Row>
      <Button type="primary" htmlType="submit" loading={saving}>
        Update Password
      </Button>
    </Form>
  );
}
