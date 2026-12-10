import * as SQLite from 'expo-sqlite';

// Conexão com o banco de dados
export const db = SQLite.openDatabaseSync('petcare.db');

// Adiciona uma coluna nova somente se ela ainda não existir (migração segura)
function adicionarColunaSeNaoExistir(tabela: string, coluna: string, tipo: string) {
  const colunas = db.getAllSync<{ name: string }>(`PRAGMA table_info(${tabela})`);
  if (!colunas.some((c) => c.name === coluna)) {
    db.execSync(`ALTER TABLE ${tabela} ADD COLUMN ${coluna} ${tipo}`);
  }
}

// Inicialização das tabelas
export function iniciarBanco() {
  db.execSync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      especie TEXT NOT NULL,
      raca TEXT,
      idade TEXT NOT NULL,
      peso REAL NOT NULL,
      sexo TEXT,
      observacoes TEXT,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE
    );
  `);

  // Tabelas de saúde dos pets
  db.execSync(`
    CREATE TABLE IF NOT EXISTS vacinas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pet_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      data_aplicacao TEXT NOT NULL,
      proxima_dose TEXT,
      veterinario TEXT,
      observacoes TEXT,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS medicamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pet_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      dosagem TEXT,
      frequencia TEXT,
      data_inicio TEXT NOT NULL,
      data_fim TEXT,
      observacoes TEXT,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
    );
  `);
  // Consultas veterinárias
  db.execSync(`
    CREATE TABLE IF NOT EXISTS consultas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pet_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      data TEXT NOT NULL,
      hora TEXT,
      motivo TEXT NOT NULL,
      local TEXT,
      veterinario TEXT,
      observacoes TEXT,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
    );
  `);
  // Controle de ração
  db.execSync(`
    CREATE TABLE IF NOT EXISTS racoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pet_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      tamanho_kg REAL NOT NULL,
      consumo_diario_g REAL NOT NULL,
      data_abertura TEXT,
      observacoes TEXT,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS compras_racao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      racao_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      data TEXT NOT NULL,
      loja TEXT NOT NULL,
      preco REAL NOT NULL,
      tamanho_kg REAL NOT NULL,
      criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (racao_id) REFERENCES racoes(id) ON DELETE CASCADE
    );
  `);
  // Atualizações do banco (migrações)
  adicionarColunaSeNaoExistir('pets', 'foto', 'TEXT');
  adicionarColunaSeNaoExistir('usuarios', 'foto', 'TEXT');
  adicionarColunaSeNaoExistir('usuarios', 'cidade', 'TEXT');
}