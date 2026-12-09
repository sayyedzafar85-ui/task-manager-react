import { DeleteOutlined, EditOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Alert, App, Breadcrumb, Button, Card, Flex, Popconfirm, Result, Segmented, Spin, Typography } from 'antd';
import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { projectApi, taskApi } from '../api';
import { getErrorMessage } from '../api/client';
import ProjectFormModal from '../components/ProjectFormModal';
import TaskTable from '../components/TaskTable';
import { useAuth } from '../context/AuthContext';
import useOverdueSync from '../hooks/useOverdueSync';
import { TASK_STATUSES } from '../utils/constants';

const { Title, Text, Paragraph } = Typography;

export default function ProjectDetails() {
  const { projectId } = useParams();
  const { isAdmin } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [editOpen, setEditOpen] = useState(false);
  const [closingOverdue, setClosingOverdue] = useState(false);

  const loadProject = useCallback(async () => {
    try {
      const response = await projectApi.get(projectId);
      setProject(response.data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useOverdueSync(loadProject);

  const tasks = useMemo(() => project?.tasks ?? [], [project]);
  const countByStatus = useMemo(
    () => tasks.reduce((counts, task) => ({ ...counts, [task.status]: (counts[task.status] ?? 0) + 1 }), {}),
    [tasks],
  );
  const visibleTasks = filter === 'ALL' ? tasks : tasks.filter((task) => task.status === filter);
  const overdueCount = countByStatus.OVERDUE ?? 0;

  const filterOptions = [
    { value: 'ALL', label: `All (${tasks.length})` },
    ...Object.entries(TASK_STATUSES).map(([value, { label }]) => ({
      value,
      label: `${label} (${countByStatus[value] ?? 0})`,
    })),
  ];

  const handleCloseOverdue = async () => {
    setClosingOverdue(true);
    try {
      const response = await taskApi.closeOverdue(Number(projectId));
      message.success(response.message);
      await loadProject();
    } catch (err) {
      message.error(getErrorMessage(err));
    } finally {
      setClosingOverdue(false);
    }
  };

  const handleDelete = async () => {
    try {
      await projectApi.remove(projectId);
      message.success('Project deleted');
      navigate('/projects', { replace: true });
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <Flex justify="center" style={{ padding: 80 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (!project) {
    return (
      <Result
        status={error.includes('not found') ? '404' : 'warning'}
        title="Project unavailable"
        subTitle={error}
        extra={<Link to="/projects">Back to projects</Link>}
      />
    );
  }

  return (
    <>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[{ title: <Link to="/projects">Projects</Link> }, { title: project.name }]}
      />

      <div className="page-header">
        <div style={{ maxWidth: 640 }}>
          <Title level={3}>{project.name}</Title>
          {project.description && (
            <Paragraph type="secondary" style={{ margin: '4px 0 0' }}>
              {project.description}
            </Paragraph>
          )}
          {project.created_by && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              Created by {project.created_by.name}
            </Text>
          )}
        </div>

        {isAdmin && (
          <Flex gap={8} wrap>
            {overdueCount > 0 && (
              <Popconfirm
                title={`Close ${overdueCount} overdue task${overdueCount > 1 ? 's' : ''}?`}
                description="All overdue tasks in this project will be closed."
                okText="Close tasks"
                onConfirm={handleCloseOverdue}
              >
                <Button danger icon={<StopOutlined />} loading={closingOverdue}>
                  Close Overdue
                </Button>
              </Popconfirm>
            )}
            <Button icon={<EditOutlined />} onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            <Popconfirm
              title="Delete this project?"
              description="All of its tasks will be deleted as well."
              okText="Delete"
              okButtonProps={{ danger: true }}
              onConfirm={handleDelete}
            >
              <Button danger icon={<DeleteOutlined />}>
                Delete
              </Button>
            </Popconfirm>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate(`/projects/${project.id}/tasks/new`)}
            >
              Add Task
            </Button>
          </Flex>
        )}
      </div>

      {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 16 }} />}

      <Card
        title="Tasks"
        extra={<Segmented size="small" options={filterOptions} value={filter} onChange={setFilter} />}
      >
        <TaskTable tasks={visibleTasks} onChange={loadProject} showAssignee={isAdmin} />
      </Card>

      <ProjectFormModal
        open={editOpen}
        project={project}
        onClose={() => setEditOpen(false)}
        onSaved={(updated) => {
          setEditOpen(false);
          setProject((current) => ({ ...current, ...updated, tasks: current.tasks }));
        }}
      />
    </>
  );
}
