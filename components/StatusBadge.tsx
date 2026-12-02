import { statusMeta, type Status } from '@/lib/problems';

export default function StatusBadge({ status, short = false }: { status: Status; short?: boolean }) {
  const meta = statusMeta[status];
  return (
    <span className={`badge ${meta.className}`} title={meta.description}>
      {short ? meta.short : meta.label}
    </span>
  );
}
