import { FolderOpenOutlined, PlusOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Empty, Flex, Pagination, Row, Tag, Typography } from 'antd';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../api';
import { getErrorMessage } from '../api/client';
import ProjectFormModal from '../components/ProjectFormModal';
import { useAuth } from '../context/AuthContext';
import useOverdueSync from '../hooks/useOverdueSync';

const { Title, Text, Paragraph } = Typography;
const PAGE_SIZE = 12;

export default function Projects() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const response = await projectApi.list({ page, per_page: PAGE_SIZE });
      setProjects(response.data);
      setMeta(response.meta);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useOverdueSync(loadProjects);

  const handleCreated = () => {
    setModalOpen(false);
    if (page === 1) {
      loadProjects();
    } else {
      setPage(1);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Title level={3}>Projects</Title>
          <Text type="secondary">
            {isAdmin ? 'All projects in your workspace' : 'Projects where you have assigned tasks'}
          </Text>
        </div>
        {isAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            New Project
          </Button>
        )}
      </div>

      {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 24 }} />}

      {loading ? (
        <Row gutter={[16, 16]}>
          {[1, 2, 3].map((key) => (
            <Col xs={24} sm={12} lg={8} key={key}>
              <Card loading />
            </Col>
          ))}
        </Row>
      ) : projects.length === 0 ? (
        <Card>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={isAdmin ? 'No projects yet' : 'No projects assigned to you yet'}
          >
            {isAdmin && (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                Create your first project
              </Button>
            )}
          </Empty>
        </Card>
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {projects.map((project) => (
              <Col xs={24} sm={12} lg={8} key={project.id}>
                <ProjectCard project={project} onOpen={() => navigate(`/projects/${project.id}`)} />
              </Col>
            ))}
          </Row>
          {meta && meta.total > PAGE_SIZE && (
            <Flex justify="end" style={{ marginTop: 24 }}>
              <Pagination current={page} pageSize={PAGE_SIZE} total={meta.total} onChange={setPage} />
            </Flex>
          )}
        </>
      )}

      <ProjectFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={handleCreated} />
    </>
  );
}

function ProjectCard({ project, onOpen }) {
  return (
    <Card hoverable className="project-card" onClick={onOpen}>
      <Flex align="center" gap={12} style={{ marginBottom: 12 }}>
        <FolderOpenOutlined style={{ fontSize: 20, color: '#4f46e5' }} />
        <Title level={5} style={{ margin: 0 }} ellipsis>
          {project.name}
        </Title>
      </Flex>

      <Paragraph type="secondary" ellipsis={{ rows: 2 }} className="project-card-description">
        {project.description || 'No description'}
      </Paragraph>

      <Flex justify="space-between" align="center" wrap gap={8}>
        <Flex gap={4}>
          <Tag>
            {project.tasks_count} {project.tasks_count === 1 ? 'task' : 'tasks'}
          </Tag>
          {project.overdue_tasks_count > 0 && <Tag color="error">{project.overdue_tasks_count} overdue</Tag>}
        </Flex>
        {project.created_by && (
          <Text type="secondary" style={{ fontSize: 12 }}>
            <UserOutlined /> {project.created_by.name}
          </Text>
        )}
      </Flex>
    </Card>
  );
}
