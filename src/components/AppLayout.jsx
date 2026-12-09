import { CheckOutlined, DownOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Dropdown, Layout, Menu, Typography } from 'antd';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils/format';

const { Header, Content } = Layout;
const { Text } = Typography;

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const navItems = [
    { key: '/projects', label: <Link to="/projects">Projects</Link> },
    { key: '/tasks', label: <Link to="/tasks">{isAdmin ? 'All Tasks' : 'My Tasks'}</Link> },
    isAdmin && { key: '/users', label: <Link to="/users">Users</Link> },
  ].filter(Boolean);
  const activeKey = navItems.find((item) => pathname.startsWith(item.key))?.key;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const userMenu = {
    items: [
      {
        key: 'account',
        disabled: true,
        label: (
          <div>
            <Text strong>{user.name}</Text>
            <br />
            <Text type="secondary">{user.email}</Text>
          </div>
        ),
      },
      { type: 'divider' },
      { key: 'profile', icon: <UserOutlined />, label: 'My Profile', onClick: () => navigate('/profile') },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Log out', danger: true, onClick: handleLogout },
    ],
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header className="app-header">
        <div className="app-header-inner">
          <Link to="/projects" className="brand">
            <span className="brand-mark">
              <CheckOutlined />
            </span>
            <span className="brand-name">Task Manager</span>
          </Link>

          <Menu mode="horizontal" selectedKeys={activeKey ? [activeKey] : []} items={navItems} disabledOverflow />

          <Dropdown menu={userMenu} trigger={['click']} placement="bottomRight">
            <button type="button" className="user-menu-trigger">
              <Avatar style={{ backgroundColor: '#4f46e5' }}>{initials(user.name)}</Avatar>
              <span className="user-menu-details">
                <Text strong>{user.name}</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {isAdmin ? 'Administrator' : 'Team Member'}
                </Text>
              </span>
              <DownOutlined style={{ fontSize: 10, color: '#8c8c8c' }} />
            </button>
          </Dropdown>
        </div>
      </Header>

      <Content>
        <div className="page">
          <Outlet />
        </div>
      </Content>
    </Layout>
  );
}
