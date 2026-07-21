import XLSX from 'xlsx';

// Lê a planilha
const workbook = XLSX.readFile('/home/rs/Área de trabalho/rotasFloripa/ClientesRudimar.xlsx');

// Pega a primeira aba
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];

// Converte para JSON
const data = XLSX.utils.sheet_to_json(sheet);

// Mostra estrutura
console.log('=== COLUNAS ===');
if (data.length > 0) {
  console.log(Object.keys(data[0] as object));
}

console.log('\n=== PRIMEIROS 3 REGISTROS ===');
console.log(JSON.stringify(data.slice(0, 3), null, 2));

console.log('\n=== TOTAL DE REGISTROS ===');
console.log(data.length);
