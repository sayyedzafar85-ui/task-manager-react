import { Tag } from 'antd';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';

export function StatusTag({ status }) {
  const config = TASK_STATUSES[status] ?? { label: status, color: 'default' };
  return <Tag color={config.color}>{config.label}</Tag>;
}

export function PriorityTag({ priority }) {
  const config = TASK_PRIORITIES[priority] ?? { label: priority, color: 'default' };
  return (
    <Tag color={config.color} variant="outlined">
      {config.label}
    </Tag>
  );
}
