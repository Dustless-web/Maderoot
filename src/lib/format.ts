export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
}

export function statusPillClass(status: string): string {
  switch (status) {
    case 'approved':
    case 'delivered':
    case 'replied':
      return 'pill pill-forest';
    case 'pending':
    case 'in_production':
    case 'confirmed':
    case 'open':
      return 'pill pill-brass';
    case 'shipped':
      return 'pill pill-terra';
    case 'rejected':
    case 'cancelled':
      return 'pill pill-danger';
    default:
      return 'pill';
  }
}

export function humanStatus(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
