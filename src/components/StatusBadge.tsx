import { Badge } from '@/components/ui/badge';

type Status = 'pending' | 'confirmed' | 'canceled' | 'completed';

interface StatusBadgeProps {
  status: Status;
}

const statusConfig = {
  pending: { label: 'Chờ xác nhận', variant: 'secondary' as const },
  confirmed: { label: 'Đã xác nhận', variant: 'default' as const },
  canceled: { label: 'Đã hủy', variant: 'destructive' as const },
  completed: { label: 'Hoàn thành', variant: 'outline' as const },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge variant={config.variant} data-testid={`badge-status-${status}`}>
      {config.label}
    </Badge>
  );
}
