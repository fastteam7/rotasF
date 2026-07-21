import mongoose from 'mongoose';

/**
 * Connection string do MongoDB Atlas
 */
const MONGODB_URI =
  'mongodb+srv://rotasDB:R1234567@cluster0.4l4kvff.mongodb.net/rotasFloripa?retryWrites=true&w=majority';

/**
 * Conecta ao MongoDB Atlas
 */
export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB Atlas conectado com sucesso!');
  } catch (error) {
    console.error('Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
}

/**
 * Desconecta do MongoDB
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    console.log('Desconectado do MongoDB');
  } catch (error) {
    console.error('Erro ao desconectar:', error);
  }
}

export default mongoose;
