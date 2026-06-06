import { SQLiteDatabase } from 'expo-sqlite';

export async function iniciarBancoDeDados(db: SQLiteDatabase) {
  try {
    // Migração de Horas para Aulas
    try {
      await db.execAsync(`ALTER TABLE disciplinas RENAME COLUMN carga_horaria TO total_aulas;`);
      console.log('Migração concluída: carga_horaria -> total_aulas');
    } catch (e) {
      // Falha esperada se a coluna já tiver sido renomeada ou a tabela não existir
    }

    // Tabela de Disciplinas
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS disciplinas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        area_estudo TEXT,
        total_aulas INTEGER NOT NULL,
        limite_faltas_percentual INTEGER NOT NULL,
        semestre TEXT,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tabela de Faltas
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS faltas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        disciplina_id INTEGER NOT NULL,
        data_falta TEXT NOT NULL,
        quantidade INTEGER NOT NULL,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (disciplina_id) REFERENCES disciplinas (id) ON DELETE CASCADE
      );
    `);

    // Tabela de Perfil
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS perfil (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        nome TEXT NOT NULL,
        curso TEXT NOT NULL,
        semestre TEXT NOT NULL
      );
      INSERT OR IGNORE INTO perfil (id, nome, curso, semestre) 
      VALUES (1, 'Estudante', 'Seu Curso', '1');
    `);
    
    console.log('Banco de dados inicializado com sucesso.');
  } catch (error) {
    console.error('Erro ao inicializar o banco de dados:', error);
    throw error;
  }
}
