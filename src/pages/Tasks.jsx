import { Alert, Card, Col, Input, Row, Select, Typography } from 'antd';
import { useCallback, useState } from 'react';
import { taskApi } from '../api';
import { getErrorMessage } from '../api/client';
import TaskTable from '../components/TaskTable';
import { useAuth } from '../context/AuthContext';
import useOverdueSync from '../hooks/useOverdueSync';
import { priorityOptions, statusOptions } from '../utils/constants';

const { Title, Text } = Typography;
const PAGE_SIZE = 15;

export default function Tasks() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState({ status: undefined, priority: undefined, search: '' });
  const [page, setPage] = useState(1);
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await taskApi.list({
        page,
        per_page: PAGE_SIZE,
        status: filters.status,
        priority: filters.priority,
        search: filters.search || undefined,
      });
      setTasks(response.data);
      setTotal(response.meta.total);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useOverdueSync(loadTasks);

  const updateFilter = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Title level={3}>{isAdmin ? 'All Tasks' : 'My Tasks'}</Title>
          <Text type="secondary">
            {isAdmin ? 'Track every task across all projects' : 'Tasks assigned to you, sorted by due date'}
          </Text>
        </div>
      </div>

      {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 16 }} />}

      <Card>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={12}>
            <Input.Search
              placeholder="Search by title"
              allowClear
              onSearch={(value) => updateFilter('search', value.trim())}
            />
          </Col>
          <Col xs={12} md={6}>
            <Select
              placeholder="Status"
              allowClear
              options={statusOptions}
              value={filters.status}
              onChange={(value) => updateFilter('status', value)}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={12} md={6}>
            <Select
              placeholder="Priority"
              allowClear
              options={priorityOptions}
              value={filters.priority}
              onChange={(value) => updateFilter('priority', value)}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>

        <TaskTable
          tasks={tasks}
          loading={loading}
          onChange={loadTasks}
          showProject
          showAssignee={isAdmin}
          pagination={{
            current: page,
            pageSize: PAGE_SIZE,
            total,
            showSizeChanger: false,
            showTotal: (count) => `${count} tasks`,
            onChange: setPage,
          }}
        />
      </Card>
    </>
  );
}
