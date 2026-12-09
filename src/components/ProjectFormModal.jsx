import { App, Form, Input, Modal } from 'antd';
import { useEffect, useState } from 'react';
import { projectApi } from '../api';
import { getErrorMessage } from '../api/client';
import { applyServerErrors } from '../utils/form';

export default function ProjectFormModal({ open, project, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { message } = App.useApp();
  const isEdit = Boolean(project);

  useEffect(() => {
    if (open) {
      form.setFieldsValue({ name: project?.name ?? '', description: project?.description ?? '' });
    }
  }, [open, project, form]);

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const response = isEdit ? await projectApi.update(project.id, values) : await projectApi.create(values);
      message.success(response.message);
      form.resetFields();
      onSaved(response.data);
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
      title={isEdit ? 'Edit Project' : 'New Project'}
      okText={isEdit ? 'Save Changes' : 'Create Project'}
      confirmLoading={saving}
      onOk={() => form.submit()}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark={false} style={{ marginTop: 16 }}>
        <Form.Item
          label="Project name"
          name="name"
          rules={[
            { required: true, message: 'Please enter a project name' },
            { max: 255, message: 'Name must be 255 characters or fewer' },
          ]}
        >
          <Input placeholder="e.g. Website Redesign" autoFocus />
        </Form.Item>
        <Form.Item label="Description" name="description">
          <Input.TextArea rows={4} maxLength={5000} showCount placeholder="What is this project about?" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
