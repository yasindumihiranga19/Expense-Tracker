const formatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** "2026-12-02T10:09:18.771Z" -> "2 Dec 2026" */
export function formatDate(isoString) {
  return formatter.format(new Date(isoString));
}
