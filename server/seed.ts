import { connectDatabase, disconnectDatabase } from './config/database.js';
import { Empresa } from './models/Empresa.js';

/**
 * Dados iniciais do seed
 * 3 registros conforme especificado
 */
const empresasIniciais = [
  {
    empresa: '2R Elementos de Fixação',
    categoria: 'Fornecedor de materiais de construção',
    cidade: 'Biguaçu',
    bairro: 'Centro',
    telefone1: '+55 48 3243-0018',
    endereco: 'R. Firmino V. Bernardino, 86 - Centro, Biguaçu - SC',
    lat: -27.5061174,
    lng: -48.6467005,
    segunda: true,
    terca: true,
    quarta: true,
    quinta: true,
    sexta: true,
    sabado: false,
    domingo: false,
  },
  {
    empresa: 'FKL Empreiteira de Ferragem',
    categoria: 'Empreiteira',
    cidade: 'Biguaçu',
    bairro: 'Bom Viver',
    telefone1: '+55 48 99931-3653',
    lat: -27.5321669,
    lng: -48.6426711,
    segunda: true,
    terca: true,
    quarta: true,
    quinta: true,
    sexta: true,
    sabado: false,
    domingo: false,
  },
  {
    empresa: 'Junkes Materiais de Construção',
    categoria: 'Loja de materiais de construção',
    cidade: 'Biguaçu',
    bairro: 'Centro',
    telefone1: '+55 48 3243-4107',
    lat: -27.4948179,
    lng: -48.6556017,
    segunda: true,
    terca: true,
    quarta: true,
    quinta: true,
    sexta: true,
    sabado: true,
    domingo: false,
  },
];

/**
 * Executa o seed do banco de dados
 */
async function seed() {
  try {
    console.log('Conectando ao MongoDB Atlas...');
    await connectDatabase();

    console.log('Limpando coleção de empresas...');
    await Empresa.deleteMany({});

    console.log('Inserindo dados iniciais...');
    const resultado = await Empresa.insertMany(empresasIniciais);

    console.log(`✓ ${resultado.length} empresas inseridas com sucesso!`);
    console.log('\nEmpresas criadas:');
    resultado.forEach((empresa, index) => {
      console.log(`  ${index + 1}. ${empresa.empresa} - ${empresa.bairro}, ${empresa.cidade}`);
    });

    await disconnectDatabase();
    console.log('\nSeed finalizado com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('Erro ao executar seed:', error);
    process.exit(1);
  }
}

seed();
