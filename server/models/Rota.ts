import mongoose, { Schema, Document } from 'mongoose';

/**
 * Interface para item de rota ordenada
 */
interface RotaItem {
  empresaId: string;
  empresa: string;
  endereco: string;
  lat: number;
  lng: number;
  ordem: number;
  distancia: number;
}

/**
 * Interface que representa uma Rota no MongoDB
 */
export interface IRota extends Document {
  nome: string;
  descricao?: string;
  dataCriacao: Date;
  ultimaExecucao?: Date;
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
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Schema do item de rota
 */
const RotaItemSchema = new Schema({
  empresaId: { type: String, required: true },
  empresa: { type: String, required: true },
  endereco: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  ordem: { type: Number, required: true },
  distancia: { type: Number, required: true },
}, { _id: false });

/**
 * Schema da Rota
 */
const RotaSchema = new Schema<IRota>(
  {
    nome: {
      type: String,
      required: [true, 'Nome da rota é obrigatório'],
      trim: true,
    },
    descricao: {
      type: String,
      trim: true,
    },
    dataCriacao: {
      type: Date,
      default: Date.now,
    },
    ultimaExecucao: {
      type: Date,
    },
    empresaIds: [{
      type: String,
    }],
    enderecos: [{
      type: String,
    }],
    categoriaSelecionada: {
      type: String,
      trim: true,
    },
    bairroSelecionado: {
      type: String,
      trim: true,
    },
    cidadeSelecionada: {
      type: String,
      trim: true,
    },
    quantidadeClientes: {
      type: Number,
      required: true,
      min: 1,
    },
    origemLat: {
      type: Number,
      required: true,
    },
    origemLng: {
      type: Number,
      required: true,
    },
    rotaOrdenada: [RotaItemSchema],
    googleMapsUrl: {
      type: String,
      required: true,
    },
    favorita: {
      type: Boolean,
      default: false,
    },
    criadoPor: {
      type: String,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Índices
RotaSchema.index({ dataCriacao: -1 });
RotaSchema.index({ favorita: 1 });
RotaSchema.index({ categoriaSelecionada: 1 });

export const Rota = mongoose.model<IRota>('Rota', RotaSchema);
