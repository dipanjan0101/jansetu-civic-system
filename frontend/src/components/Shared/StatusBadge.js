import React from 'react';
import { Clock, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import './Shared.css';

const StatusBadge = ({ status, showIcon = true, size = 'medium' }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'Reported':
        return {
          icon: AlertCircle,
          color: 'status-badge-reported',
          label: 'Reported'
        };
      case 'Assigned':
        return {
          icon: TrendingUp,
          color: 'status-badge-assigned',
          label: 'Assigned'
        };
      case 'In Progress':
        return {
          icon: Clock,
          color: 'status-badge-progress',
          label: 'In Progress'
        };
      case 'Resolved':
        return {
          icon: CheckCircle,
          color: 'status-badge-resolved',
          label: 'Resolved'
        };
      default:
        return {
          icon: Clock,
          color: 'status-badge-default',
          label: status
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <span className={`status-badge ${config.color} status-badge-${size}`}>
      {showIcon && <Icon size={size === 'small' ? 14 : 16} />}
      {config.label}
    </span>
  );
};

export default StatusBadge;