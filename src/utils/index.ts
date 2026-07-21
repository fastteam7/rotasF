export * from './haversine';
export * from './cn';

/**
 * Formata data para exibição
 */
export function formatarData(data: Date | string | undefined): string {
  if (!data) return 'Nunca';

  const date = typeof data === 'string' ? new Date(data) : data;

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

/**
 * Formata telefone para exibição
 */
export function formatarTelefone(telefone: string | undefined): string {
  if (!telefone) return '-';
  return telefone;
}

/**
 * Gera um ID único
 */
export function gerarId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

/**
 * Debounce function
 */
export function debounce<Args extends unknown[]>(
  func: (...args: Args) => void,
  wait: number
): (...args: Args) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Args) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Capitaliza a primeira letra
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
