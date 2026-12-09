import { DownOutlined, LockOutlined } from '@ant-design/icons';
import { App, Avatar, Button, Dropdown, Flex, Popconfirm, Table, Tooltip, Typography } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { taskApi } from '../api';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { NEXT_STATUSES, TASK_STATUSES } from '../utils/constants';
import { formatDate, initials, isPastDue } from '../utils/format';
import { PriorityTag, StatusTag } from './TaskTags';

const { Text } = Typography;

export default function TaskTable({
  tasks,
  loading,
  onChange,
  pagination = false,
  showProject = false,
  showAssignee = true,
}) {
  const { user, isAdmin } = useAuth();
  const { message } = App.useApp();
  const [pendingId, setPendingId] = useState(null);

  const runAction = async (task, action) => {
    setPendingId(task.id);
    try {
      const response = await action();
      message.success(response.message);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setPendingId(null);
      // reload even after an error: the task may have been marked overdue
      onChange();
    }
  };

  const renderActions = (task) => {
    const busy = pendingId === task.id;

    if (task.status === 'CLOSED') {
      return <Text type="secondary">-</Text>;
    }

    if (task.status === 'OVERDUE') {
      if (!isAdmin) {
        return (
          <Tooltip title="Overdue tasks can only be closed by an admin">
            <Text type="danger">
              <LockOutlined /> Locked
            </Text>
          </Tooltip>
        );
      }
      return (
        <Popconfirm
          title="Close this task?"
          description="The overdue task will be marked as closed."
          okText="Close task"
          onConfirm={() => runAction(task, () => taskApi.close(task.id))}
        >
          <Button danger size="small" loading={busy}>
            Close
          </Button>
        </Popconfirm>
      );
    }

    const canUpdate = isAdmin || task.assignee?.id === user.id;
    if (!canUpdate) {
      return null;
    }

    const items = NEXT_STATUSES[task.status].map((status) => ({
      key: status,
      label: TASK_STATUSES[status].label,
    }));

    return (
      <Dropdown
        trigger={['click']}
        disabled={busy}
        menu={{
          items,
          onClick: ({ key }) => runAction(task, () => taskApi.updateStatus(task.id, key)),
        }}
      >
        <Button size="small" loading={busy}>
          Update status <DownOutlined />
        </Button>
      </Dropdown>
    );
  };

  const columns = [
    {
      title: 'Task',
      dataIndex: 'title',
      render: (title, task) => (
        <div>
          <Text strong>{title}</Text>
          {task.description && (
            <Text type="secondary" ellipsis={{ tooltip: task.description }} style={{ display: 'block', fontSize: 13 }}>
              {task.description}
            </Text>
          )}
        </div>
      ),
    },
    showProject && {
      title: 'Project',
      dataIndex: ['project', 'name'],
      width: 190,
      ellipsis: true,
      render: (name, task) => <Link to={`/projects/${task.project.id}`}>{name}</Link>,
    },
    showAssignee && {
      title: 'Assignee',
      dataIndex: ['assignee', 'name'],
      width: 170,
      render: (name) => (
        <Flex align="center" gap={8}>
          <Avatar size="small" style={{ backgroundColor: '#e0e7ff', color: '#4338ca', fontSize: 11 }}>
            {initials(name)}
          </Avatar>
          <span style={{ whiteSpace: 'nowrap' }}>{name}</span>
        </Flex>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      width: 110,
      render: (priority) => <PriorityTag priority={priority} />,
    },
    {
      title: 'Due Date',
      dataIndex: 'due_date',
      width: 130,
      render: (date, task) => {
        const late = task.status === 'OVERDUE' || (['TODO', 'IN_PROGRESS'].includes(task.status) && isPastDue(date));
        return (
          <Text type={late ? 'danger' : undefined} style={{ whiteSpace: 'nowrap' }}>
            {formatDate(date)}
          </Text>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 120,
      render: (status) => <StatusTag status={status} />,
    },
    {
      title: '',
      key: 'actions',
      align: 'right',
      width: 160,
      render: (_, task) => renderActions(task),
    },
  ].filter(Boolean);

  // the task column takes whatever is left, but never less than 220px
  const scrollWidth = columns.reduce((sum, column) => sum + (column.width ?? 0), 0) + 220;

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={tasks}
      loading={loading}
      pagination={pagination}
      // fixed layout so long descriptions get cut with "..." instead of pushing the actions column out
      tableLayout="fixed"
      scroll={{ x: scrollWidth }}
      locale={{ emptyText: 'No tasks found' }}
    />
  );
}
