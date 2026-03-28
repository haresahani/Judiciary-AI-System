export function formatTimeSince(isoDate) {
  if (!isoDate) return '—';
  const t = new Date(isoDate).getTime();
  if (Number.isNaN(t)) return '—';
  let seconds = Math.floor((Date.now() - t) / 1000);
  if (seconds < 0) return 'just now';
  if (seconds < 60) return `${seconds} sec ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day(s) ago`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  try {
    return new Date(isoDate).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '—';
  }
}
