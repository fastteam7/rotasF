import XLSX from 'xlsx';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { Empresa } from './models/Empresa.js';

interface ExcelRow {
  Empresa?: string;
  Categoria?: string;
  'URL Maps'?: string;
  'Total Avaliações'?: number;
  'Telefone 1'?: string;
  'Telefone 2'?: string;
  'Endereço'?: string;
  LAT?: number;
  LNG?: number;
  Bairro?: string;
  Cidade?: string;
  CEP?: string;
  plusCode?: string;
  imageUrl?: string;
  'Segunda-feira'?: string;
  'Terça-feira'?: string;
  'Quarta-feira'?: string;
  'Quinta-feira'?: string;
  'Sexta-feira'?: string;
  'Sábado'?: string;
  Domingo?: string;
}

/**
 * Converte LAT/LNG do formato inteiro para decimal
 * Ex: -275061174 -> -27.5061174
 */
function converterCoordenada(valor: number | undefined): number {
  if (!valor) return 0;
  // Se o valor absoluto for maior que 180, precisa converter
  if (Math.abs(valor) > 180) {
    return valor / 10000000;
  }
  return valor;
}

/**
 * Verifica se um dia está aberto (não é "Fechado" ou vazio)
 */
function diaAberto(horario: string | undefined): boolean {
  if (!horario) return false;
  const h = horario.toLowerCase().trim();
  return h !== 'fechado' && h !== 'closed' && h !== '';
}

async function importarClientes() {
  try {
    console.log('Conectando ao MongoDB Atlas...');
    await connectDatabase();

    // Lê a planilha
    console.log('Lendo planilha...');
    const workbook = XLSX.readFile('/home/rs/Área de trabalho/rotasFloripa/ClientesRudimar.xlsx');
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const dados: ExcelRow[] = XLSX.utils.sheet_to_json(sheet);

    console.log(`Encontrados ${dados.length} registros na planilha`);

    // Limpa a coleção
    console.log('Limpando coleção de empresas...');
    await Empresa.deleteMany({});

    // Prepara os dados para inserção
    const empresas = dados
      .filter(row => row.Empresa && row.LAT && row.LNG) // Filtra registros válidos
      .map(row => ({
        empresa: row.Empresa!.trim(),
        categoria: row.Categoria?.trim() || 'Outros',
        urlMaps: row['URL Maps'] || undefined,
        totalAvaliacoes: row['Total Avaliações'] || 0,
        telefone1: row['Telefone 1'] || undefined,
        telefone2: row['Telefone 2'] || undefined,
        endereco: row['Endereço'] || undefined,
        lat: converterCoordenada(row.LAT),
        lng: converterCoordenada(row.LNG),
        bairro: row.Bairro?.trim() || 'Não informado',
        cidade: row.Cidade?.trim() || 'Não informada',
        cep: row.CEP || undefined,
        plusCode: row.plusCode || undefined,
        imageUrl: row.imageUrl || undefined,
        segunda: diaAberto(row['Segunda-feira']),
        terca: diaAberto(row['Terça-feira']),
        quarta: diaAberto(row['Quarta-feira']),
        quinta: diaAberto(row['Quinta-feira']),
        sexta: diaAberto(row['Sexta-feira']),
        sabado: diaAberto(row['Sábado']),
        domingo: diaAberto(row.Domingo),
      }));

    console.log(`Inserindo ${empresas.length} empresas...`);

    // Insere em lotes de 100
    const batchSize = 100;
    let inserted = 0;

    for (let i = 0; i < empresas.length; i += batchSize) {
      const batch = empresas.slice(i, i + batchSize);
      await Empresa.insertMany(batch);
      inserted += batch.length;
      console.log(`  Progresso: ${inserted}/${empresas.length}`);
    }

    console.log(`\n✓ ${inserted} empresas importadas com sucesso!`);

    // Mostra resumo
    const stats = await Empresa.aggregate([
      {
        $group: {
          _id: '$cidade',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    console.log('\n=== RESUMO POR CIDADE ===');
    stats.forEach(s => {
      console.log(`  ${s._id}: ${s.count} empresas`);
    });

    const categorias = await Empresa.distinct('categoria');
    console.log(`\n=== TOTAL DE CATEGORIAS: ${categorias.length} ===`);

    await disconnectDatabase();
    console.log('\nImportação finalizada!');
    process.exit(0);
  } catch (error) {
    console.error('Erro na importação:', error);
    process.exit(1);
  }
}

importarClientes();
