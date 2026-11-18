import { statusLabel, statusTone } from '../../utils/format';

export default function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <span className={`badge badge--${statusTone(status)}`}>
      <span className="badge__dot" aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}
