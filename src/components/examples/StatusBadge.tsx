import StatusBadge from '../StatusBadge';

export default function StatusBadgeExample() {
  return (
    <div className="flex flex-wrap gap-4 p-8">
      <StatusBadge status="pending" />
      <StatusBadge status="confirmed" />
      <StatusBadge status="canceled" />
      <StatusBadge status="completed" />
    </div>
  );
}
