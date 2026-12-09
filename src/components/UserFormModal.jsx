import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { App, Form, Input, Modal, Radio } from 'antd';
import { useState } from 'react';
import { userApi } from '../api';
import { getErrorMessage } from '../api/client';
import { roleOptions } from '../utils/constants';
import { applyServerErrors, confirmPasswordRules, passwordRules } from '../utils/form';

const ROLE_HINTS = {
  USER: 'Can see the tasks assigned to them and update their status.',
  ADMIN: 'Full access: projects, tasks, closing overdue tasks and adding users.',
};

export default function UserFormModal({ open, onClose, onCreated }) {
  const [form] = Form.useForm();
  const role = Form.useWatch('role', form);
  const [saving, setSaving] = useState(false);
  const { message } = App.useApp();

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const response = await userApi.create(values);
      message.success(response.message);
      form.resetFields();
      onCreated(response.data);
    } catch (error) {
      if (!applyServerErrors(form, error)) {
        message.error(getErrorMessage(error));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Add User"
      okText="Create Account"
      confirmLoading={saving}
      onOk={() => form.submit()}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
        initialValues={{ role: 'USER' }}
        style={{ marginTop: 16 }}
      >
        <Form.Item label="Role" name="role" extra={ROLE_HINTS[role]}>
          <Radio.Group options={roleOptions} optionType="button" buttonStyle="solid" />
        </Form.Item>
        <Form.Item label="Full name" name="name" rules={[{ required: true, message: 'Please enter a name' }]}>
          <Input prefix={<UserOutlined />} placeholder="Jane Doe" autoFocus />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Please enter an email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="jane@company.com" autoComplete="off" />
        </Form.Item>
        <Form.Item
          label="Temporary password"
          name="password"
          extra="At least 8 characters with letters and numbers. Share it with the person securely."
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
      </Form>
    </Modal>
  );
}
