export function todayISO() {
  return new Date().toLocaleDateString('sv-SE');
}

export function formatPrice(value: string | number) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'full',
    timeStyle: 'short',
  });
}
