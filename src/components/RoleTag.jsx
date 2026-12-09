import { Tag } from 'antd';
import { ROLES } from '../utils/constants';

export default function RoleTag({ role }) {
  const config = ROLES[role] ?? { label: role, color: 'default' };
  return <Tag color={config.color}>{config.label}</Tag>;
}
