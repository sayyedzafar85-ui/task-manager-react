import { PlusOutlined } from '@ant-design/icons';
import { Alert, Avatar, Button, Card, Flex, Segmented, Table, Tag, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { userApi } from '../api';
import { getErrorMessage } from '../api/client';
import RoleTag from '../components/RoleTag';
import UserFormModal from '../components/UserFormModal';
import { useAuth } from '../context/AuthContext';
import { formatDate, initials } from '../utils/format';

const { Title, Text } = Typography;

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    userApi
      .list()
      .then((response) => active && setUsers(response.data))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const visibleUsers = useMemo(
    () => (roleFilter === 'ALL' ? users : users.filter((user) => user.role === roleFilter)),
    [users, roleFilter],
  );

  const adminCount = users.filter((user) => user.role === 'ADMIN').length;
  const filterOptions = [
    { label: `All (${users.length})`, value: 'ALL' },
    { label: `Admins (${adminCount})`, value: 'ADMIN' },
    { label: `Users (${users.length - adminCount})`, value: 'USER' },
  ];

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_, user) => (
        <Flex align="center" gap={12}>
          <Avatar style={{ backgroundColor: user.role === 'ADMIN' ? '#4f46e5' : '#8c8c8c' }}>
            {initials(user.name)}
          </Avatar>
          <div>
            <Text strong>{user.name}</Text>
            {user.id === currentUser.id && <Tag style={{ marginLeft: 8 }}>You</Tag>}
            <br />
            <Text type="secondary">{user.email}</Text>
          </div>
        </Flex>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      width: 140,
      render: (role) => <RoleTag role={role} />,
    },
    {
      title: 'Joined',
      dataIndex: 'created_at',
      width: 160,
      render: formatDate,
    },
  ];

  const handleCreated = (newUser) => {
    setModalOpen(false);
    setUsers((current) => [...current, newUser].sort((a, b) => a.name.localeCompare(b.name)));
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Title level={3}>Users</Title>
          <Text type="secondary">Everyone who can sign in to the workspace</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          Add User
        </Button>
      </div>

      {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 16 }} />}

      <Card>
        <Segmented options={filterOptions} value={roleFilter} onChange={setRoleFilter} style={{ marginBottom: 16 }} />
        <Table
          rowKey="id"
          columns={columns}
          dataSource={visibleUsers}
          loading={loading}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
          scroll={{ x: 560 }}
        />
      </Card>

      <UserFormModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={handleCreated} />
    </>
  );
}
