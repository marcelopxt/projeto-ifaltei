import { useSQLiteContext } from 'expo-sqlite';

export type Disciplina = {
  id: number;
  nome: string;
  total_aulas: number;
  limite_faltas_percentual: number;
  semestre: string | null;
  criado_em: string;
};

export type Falta = {
  id: number;
  disciplina_id: number;
  data_falta: string;
  quantidade: number;
  status: string;
  documento_uri: string | null;
  documento_nome: string | null;
  criado_em: string;
};

export type Perfil = {
  id: number;
  nome: string;
  curso: string;
  semestre: string;
};

export function useBancoDeDados() {
  const db = useSQLiteContext();

  async function adicionarDisciplina(
    nome: string, 
    total_aulas: number, 
    limite_faltas_percentual: number
  ) {
    const statement = await db.prepareAsync(
      `INSERT INTO disciplinas (nome, area_estudo, total_aulas, limite_faltas_percentual, semestre) 
       VALUES ($nome, null, $total_aulas, $limite_faltas_percentual, null)`
    );
    try {
      const result = await statement.executeAsync({
        $nome: nome,
        $total_aulas: total_aulas,
        $limite_faltas_percentual: limite_faltas_percentual
      });
      return result.lastInsertRowId;
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function listarDisciplinas() {
    try {
      return await db.getAllAsync<Disciplina>('SELECT * FROM disciplinas ORDER BY id DESC');
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async function listarDisciplinasComFaltas() {
    try {
      return await db.getAllAsync<Disciplina & { total_faltas: number }>(`
        SELECT 
          d.*, 
          COALESCE(SUM(f.quantidade), 0) AS total_faltas
        FROM disciplinas d
        LEFT JOIN faltas f ON d.id = f.disciplina_id
        GROUP BY d.id
        ORDER BY d.id DESC
      `);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async function registrarFalta(disciplina_id: number, data_falta: string, quantidade: number) {
    const statement = await db.prepareAsync(
      `INSERT INTO faltas (disciplina_id, data_falta, quantidade) VALUES ($disciplina_id, $data_falta, $quantidade)`
    );
    try {
      const result = await statement.executeAsync({
        $disciplina_id: disciplina_id,
        $data_falta: data_falta,
        $quantidade: quantidade
      });
      return result.lastInsertRowId;
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function obterFaltasDaDisciplina(disciplinaId: number): Promise<Falta[]> {
    try {
      return await db.getAllAsync<Falta>(
        'SELECT * FROM faltas WHERE disciplina_id = ? ORDER BY data_falta DESC',
        [disciplinaId]
      );
    } catch (error) {
      throw error;
    }
  }

  async function obterFaltaPorId(id: number): Promise<Falta & { disciplina_nome: string }> {
    try {
      const result = await db.getFirstAsync<Falta & { disciplina_nome: string }>(
        'SELECT faltas.*, disciplinas.nome as disciplina_nome FROM faltas JOIN disciplinas ON faltas.disciplina_id = disciplinas.id WHERE faltas.id = ?',
        [id]
      );
      if (!result) throw new Error('Falta não encontrada');
      return result;
    } catch (error) {
      throw error;
    }
  }

  async function anexarDocumentoFalta(id: number, uri: string, nome: string) {
    const statement = await db.prepareAsync(
      `UPDATE faltas SET status = 'Justificada', documento_uri = $uri, documento_nome = $nome WHERE id = $id`
    );
    try {
      await statement.executeAsync({ $id: id, $uri: uri, $nome: nome });
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function removerDocumentoFalta(id: number) {
    const statement = await db.prepareAsync(
      `UPDATE faltas SET status = 'Não Justificada', documento_uri = null, documento_nome = null WHERE id = $id`
    );
    try {
      await statement.executeAsync({ $id: id });
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function removerFalta(id: number) {
    const statement = await db.prepareAsync(`DELETE FROM faltas WHERE id = $id`);
    try {
      await statement.executeAsync({ $id: id });
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function editarDisciplina(
    id: number,
    nome: string, 
    total_aulas: number, 
    limite_faltas_percentual: number
  ) {
    const statement = await db.prepareAsync(
      `UPDATE disciplinas 
       SET nome = $nome, area_estudo = null, total_aulas = $total_aulas, 
           limite_faltas_percentual = $limite_faltas_percentual, semestre = null
       WHERE id = $id`
    );
    try {
      await statement.executeAsync({
        $id: id,
        $nome: nome,
        $total_aulas: total_aulas,
        $limite_faltas_percentual: limite_faltas_percentual
      });
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function excluirDisciplina(id: number) {
    const statement = await db.prepareAsync(
      `DELETE FROM disciplinas WHERE id = $id`
    );
    try {
      await statement.executeAsync({ $id: id });
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function limparBancoDeDados() {
    try {
      await db.execAsync('DELETE FROM faltas; DELETE FROM disciplinas;');
    } catch (error) {
      throw error;
    }
  }

  async function exportarDadosParaJSON() {
    try {
      const disciplinas = await db.getAllAsync<Disciplina>('SELECT * FROM disciplinas');
      const faltas = await db.getAllAsync<Falta>('SELECT * FROM faltas');
      return { disciplinas, faltas };
    } catch (error) {
      throw error;
    }
  }

  async function obterPerfil(): Promise<Perfil> {
    try {
      const result = await db.getFirstAsync<Perfil>('SELECT * FROM perfil WHERE id = 1');
      return result || { id: 1, nome: 'Estudante', curso: 'Seu Curso', semestre: '1' };
    } catch (error) {
      throw error;
    }
  }

  async function atualizarPerfil(nome: string, curso: string, semestre: string) {
    const statement = await db.prepareAsync(
      `UPDATE perfil SET nome = $nome, curso = $curso, semestre = $semestre WHERE id = 1`
    );
    try {
      await statement.executeAsync({
        $nome: nome,
        $curso: curso,
        $semestre: semestre
      });
    } finally {
      await statement.finalizeAsync();
    }
  }

  return {
    adicionarDisciplina,
    listarDisciplinas,
    listarDisciplinasComFaltas,
    editarDisciplina,
    excluirDisciplina,
    registrarFalta,
    obterFaltasDaDisciplina,
    obterFaltaPorId,
    anexarDocumentoFalta,
    removerDocumentoFalta,
    removerFalta,
    limparBancoDeDados,
    exportarDadosParaJSON,
    obterPerfil,
    atualizarPerfil
  };
}
