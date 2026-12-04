export function formatDate(date: number | string | Date): string {
  return new Date(date).toLocaleDateString('fr-FR');
}

export function formatMonthYear(date: string | null | undefined): string {
  if (!date) return '-';

  return new Date(date).toLocaleDateString('fr-FR', {
    month: 'short',
    year: 'numeric',
  });
}
