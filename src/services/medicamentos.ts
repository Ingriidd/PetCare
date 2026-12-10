import { db } from '../database/database';

export interface Medicamento {
  id: number;
  pet_id: number;
  usuario_id: number;
  nome: string;
  dosagem: string | null;
  frequencia: string | null;
  data_inicio: string;
  data_fim: string | null;
  observacoes: string | null;
}

export interface DadosMedicamento {
  nome: string;
  dosagem: string;
  frequencia: string;
  dataInicio: string;
  dataFim: string | null;
  observacoes: string;
}

// Lista primeiro os que estão em uso e depois os finalizados
export function listarMedicamentos(petId: number, usuarioId: number): Medicamento[] {
  return db.getAllSync<Medicamento>(
    `SELECT * FROM medicamentos
     WHERE pet_id = ? AND usuario_id = ?
     ORDER BY (data_fim IS NOT NULL AND data_fim < date('now', 'localtime')) ASC,
              data_inicio DESC, id DESC`,
    [petId, usuarioId]
  );
}

export function cadastrarMedicamento(petId: number, usuarioId: number, dados: DadosMedicamento) {
  const resultado = db.runSync(
    `INSERT INTO medicamentos (pet_id, usuario_id, nome, dosagem, frequencia, data_inicio, data_fim, observacoes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      petId,
      usuarioId,
      dados.nome.trim(),
      dados.dosagem.trim() || null,
      dados.frequencia.trim() || null,
      dados.dataInicio,
      dados.dataFim,
      dados.observacoes.trim() || null,
    ]
  );
  return resultado.lastInsertRowId;
}

export function editarMedicamento(medicamentoId: number, usuarioId: number, dados: DadosMedicamento) {
  return db.runSync(
    `UPDATE medicamentos
     SET nome = ?, dosagem = ?, frequencia = ?, data_inicio = ?, data_fim = ?, observacoes = ?
     WHERE id = ? AND usuario_id = ?`,
    [
      dados.nome.trim(),
      dados.dosagem.trim() || null,
      dados.frequencia.trim() || null,
      dados.dataInicio,
      dados.dataFim,
      dados.observacoes.trim() || null,
      medicamentoId,
      usuarioId,
    ]
  );
}

export function excluirMedicamento(medicamentoId: number, usuarioId: number) {
  return db.runSync('DELETE FROM medicamentos WHERE id = ? AND usuario_id = ?', [medicamentoId, usuarioId]);
}

// Tratamentos que terminam nos próximos dias (para lembretes)
export function medicamentosTerminando(usuarioId: number, dias: number = 7) {
  return db.getAllSync<Medicamento & { pet_nome: string }>(
    `SELECT m.*, p.nome AS pet_nome
     FROM medicamentos m
     JOIN pets p ON p.id = m.pet_id
     WHERE m.usuario_id = ?
       AND m.data_fim IS NOT NULL
       AND m.data_fim >= date('now', 'localtime')
       AND m.data_fim <= date('now', 'localtime', ?)
     ORDER BY m.data_fim ASC`,
    [usuarioId, `+${dias} days`]
  );
}