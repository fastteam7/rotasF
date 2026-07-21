import mongoose, { Schema, Document } from 'mongoose';

/**
 * Interface que representa uma Empresa no MongoDB
 */
export interface IEmpresa extends Document {
  empresa: string;
  ultimaVisita?: Date;
  categoria: string;
  urlMaps?: string;
  totalAvaliacoes?: number;
  telefone1?: string;
  telefone2?: string;
  endereco?: string;
  lat: number;
  lng: number;
  bairro: string;
  cidade: string;
  cep?: string;
  plusCode?: string;
  link1?: string;
  site?: string;
  imageUrl?: string;

  // Dias da semana para agendamento
  segunda?: boolean;
  terca?: boolean;
  quarta?: boolean;
  quinta?: boolean;
  sexta?: boolean;
  sabado?: boolean;
  domingo?: boolean;

  createdAt: Date;
  updatedAt: Date;
}

/**
 * Schema da Empresa
 */
const EmpresaSchema = new Schema<IEmpresa>(
  {
    empresa: {
      type: String,
      required: [true, 'Nome da empresa é obrigatório'],
      trim: true,
      index: true,
    },
    ultimaVisita: {
      type: Date,
    },
    categoria: {
      type: String,
      required: [true, 'Categoria é obrigatória'],
      trim: true,
      index: true,
    },
    urlMaps: {
      type: String,
      trim: true,
    },
    totalAvaliacoes: {
      type: Number,
      default: 0,
    },
    telefone1: {
      type: String,
      trim: true,
    },
    telefone2: {
      type: String,
      trim: true,
    },
    endereco: {
      type: String,
      trim: true,
    },
    lat: {
      type: Number,
      required: [true, 'Latitude é obrigatória'],
    },
    lng: {
      type: Number,
      required: [true, 'Longitude é obrigatória'],
    },
    bairro: {
      type: String,
      required: [true, 'Bairro é obrigatório'],
      trim: true,
      index: true,
    },
    cidade: {
      type: String,
      required: [true, 'Cidade é obrigatória'],
      trim: true,
      index: true,
    },
    cep: {
      type: String,
      trim: true,
    },
    plusCode: {
      type: String,
      trim: true,
    },
    link1: {
      type: String,
      trim: true,
    },
    site: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
    },

    // Dias da semana
    segunda: { type: Boolean, default: false },
    terca: { type: Boolean, default: false },
    quarta: { type: Boolean, default: false },
    quinta: { type: Boolean, default: false },
    sexta: { type: Boolean, default: false },
    sabado: { type: Boolean, default: false },
    domingo: { type: Boolean, default: false },
  },
  {
    timestamps: true, // Adiciona createdAt e updatedAt automaticamente
    versionKey: false,
  }
);

// Índice composto para buscas por texto
EmpresaSchema.index({
  empresa: 'text',
  categoria: 'text',
  bairro: 'text',
  cidade: 'text',
});

// Índice geoespacial para consultas por proximidade
EmpresaSchema.index({ lat: 1, lng: 1 });

export const Empresa = mongoose.model<IEmpresa>('Empresa', EmpresaSchema);
