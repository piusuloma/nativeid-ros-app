export const formatNaira = (amount: number, opts: { decimals?: number } = {}) => {
  const { decimals = 0 } = opts;
  const formatted = Math.abs(amount).toLocaleString('en-NG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${amount < 0 ? '-' : ''}₦${formatted}`;
};

export const formatNumber = (value: number) =>
  value.toLocaleString('en-NG', { maximumFractionDigits: 2 });

export const formatTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
};

export const formatRelative = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};
