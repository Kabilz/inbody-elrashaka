export function formatDate(value?: string | null) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' });
}
