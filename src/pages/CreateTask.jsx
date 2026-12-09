import {
  App,
  Breadcrumb,
  Button,
  Card,
  Col,
  DatePicker,
  Flex,
  Form,
  Input,
  Result,
  Row,
  Select,
  Spin,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { projectApi, taskApi, userApi } from '../api';
import { getErrorMessage } from '../api/client';
import { priorityOptions } from '../utils/constants';
import { applyServerErrors } from '../utils/form';

const { Title, Text } = Typography;

export default function CreateTask() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm();

  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([projectApi.get(projectId), userApi.list({ role: 'USER' })])
      .then(([projectResponse, usersResponse]) => {
        if (!active) return;
        setProject(projectResponse.data);
        setUsers(usersResponse.data);
      })
      .catch((err) => active && setLoadError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [projectId]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      await taskApi.create({
        ...values,
        project_id: Number(projectId),
        due_date: values.due_date.format('YYYY-MM-DD'),
      });
      message.success('Task created and assigned');
      navigate(`/projects/${projectId}`);
    } catch (err) {
      if (!applyServerErrors(form, err)) {
        message.error(getErrorMessage(err));
      }
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Flex justify="center" style={{ padding: 80 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (loadError) {
    return <Result status="warning" title="Unable to load the form" subTitle={loadError} />;
  }

  const userOptions = users.map((user) => ({ value: user.id, label: `${user.name} (${user.email})` }));

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/projects">Projects</Link> },
          { title: <Link to={`/projects/${projectId}`}>{project.name}</Link> },
          { title: 'New Task' },
        ]}
      />

      <div className="page-header">
        <div>
          <Title level={3}>Create Task</Title>
          <Text type="secondary">New tasks start as To Do and are assigned to one team member.</Text>
        </div>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          requiredMark="optional"
          initialValues={{ priority: 'MEDIUM', due_date: dayjs().add(7, 'day') }}
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[
              { required: true, message: 'Please enter a title' },
              { max: 255, message: 'Title must be 255 characters or fewer' },
            ]}
          >
            <Input placeholder="e.g. Prepare the sprint demo" />
          </Form.Item>

          <Form.Item label="Description" name="description">
            <Input.TextArea
              rows={4}
              maxLength={5000}
              showCount
              placeholder="Add details, links or acceptance criteria"
            />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label="Priority" name="priority" rules={[{ required: true }]}>
                <Select options={priorityOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Due date"
                name="due_date"
                rules={[{ required: true, message: 'Please pick a due date' }]}
                extra="Tasks past their due date become overdue automatically."
              >
                <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Assign to"
            name="assigned_to"
            rules={[{ required: true, message: 'Please select a team member' }]}
            extra={users.length === 0 ? 'No team members yet. Users appear here after they register.' : undefined}
          >
            <Select showSearch optionFilterProp="label" placeholder="Select a team member" options={userOptions} />
          </Form.Item>

          <Flex justify="end" gap={8} style={{ marginTop: 8 }}>
            <Button onClick={() => navigate(`/projects/${projectId}`)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Create Task
            </Button>
          </Flex>
        </Form>
      </Card>
    </div>
  );
}
