/**
 * Item de rota ordenada
 */
export interface RotaItem {
  empresaId: string;
  empresa: string;
  endereco: string;
  lat: number;
  lng: number;
  ordem: number;
  distancia: number;
}

/**
 * Interface principal da Rota
 */
export interface Rota {
  _id?: string;
  nome: string;
  descricao?: string;
  dataCriacao: Date | string;
  ultimaExecucao?: Date | string;
  empresaIds: string[];
  enderecos: string[];
  categoriaSelecionada?: string;
  bairroSelecionado?: string;
  cidadeSelecionada?: string;
  quantidadeClientes: number;
  origemLat: number;
  origemLng: number;
  rotaOrdenada: RotaItem[];
  googleMapsUrl: string;
  favorita: boolean;
  criadoPor?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * DTO para criação de rota
 */
export type CreateRotaDTO = Omit<Rota, '_id' | 'createdAt' | 'updatedAt'>;

/**
 * Estatísticas de rotas
 */
export interface RotaStats {
  totalRotas: number;
  rotasFavoritas: number;
  rotasHoje: number;
  ultimaRota?: {
    nome: string;
    dataCriacao: string;
    quantidadeClientes: number;
  };
}

/**
 * Estado do wizard de criação de rota
 */
export interface WizardState {
  step: number;
  categoria?: string;
  cidade?: string;
  bairro?: string;
  empresasSelecionadas: string[];
  maxClientes: number;
  origemLat?: number;
  origemLng?: number;
  rotaOrdenada: RotaItem[];
  nome: string;
}
