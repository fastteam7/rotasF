export * from './empresa';
export * from './rota';

/**
 * Coordenadas geográficas
 */
export interface Coordenadas {
  lat: number;
  lng: number;
}

/**
 * Resposta padrão da API
 */
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  total?: number;
}

/**
 * Toast notification type
 */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

/**
 * Theme type
 */
export type Theme = 'light' | 'dark' | 'system';
