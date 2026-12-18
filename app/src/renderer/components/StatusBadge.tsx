import { STATUS_LABEL, type StepStatus } from '../../shared/types';

export function StatusBadge({ status }: { status: StepStatus }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABEL[status]}</span>;
}
