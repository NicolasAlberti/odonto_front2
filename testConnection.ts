// testConnection.ts

import dbConnect from './src/lib/mongodb';

async function testConnection() {
  try {
    await dbConnect();
    console.log('Conexão com o MongoDB estabelecida com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('Erro ao conectar com o MongoDB:', error);
    process.exit(1);
  }
}

testConnection();
